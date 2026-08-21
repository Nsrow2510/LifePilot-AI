import { supabase } from "@/lib/supabase";
import { Email } from "@/types/email";

import {
  GmailApiError,
  getCurrentGmailHistoryId,
  getGmailEmailsByIds,
  getGmailHistoryChanges,
  getRecentGmailEmails,
  moveGmailMessageToTrash,
} from "@/services/google/gmailService";

export interface GmailSyncResult {
  hasChanges: boolean;

  skipped?: boolean;

  historyExpired?: boolean;

  added?: number;

  updated?: number;

  deleted?: number;
}

const activeGmailSyncs = new Map<
  string,
  Promise<GmailSyncResult>
>();

const MAX_GMAIL_429_RETRIES = 2;

function waitForGmailRetry(
  delayMs: number
) {
  return new Promise<void>(
    (resolve) => {
      setTimeout(resolve, delayMs);
    }
  );
}

async function syncGmailEmailsWithRetry(
  accountId: string
): Promise<GmailSyncResult> {
  for (
    let attempt = 0;
    attempt <= MAX_GMAIL_429_RETRIES;
    attempt++
  ) {
    try {
      return await syncGmailEmailsOnce(
        accountId
      );
    } catch (error) {
      const isRateLimited =
        error instanceof GmailApiError &&
        error.status === 429;

      if (
        !isRateLimited ||
        attempt === MAX_GMAIL_429_RETRIES
      ) {
        throw error;
      }

      const delayMs =
        1000 * 2 ** attempt;

      console.warn(
        "Gmail rate limited; retrying sync:",
        accountId,
        `attempt ${attempt + 1}`,
        `in ${delayMs}ms`
      );

      await waitForGmailRetry(delayMs);
    }
  }

  throw new Error(
    "Gmail sync retry loop ended unexpectedly."
  );
}

/*
 * ====================================================
 * MAP DATABASE EMAIL → APP EMAIL
 * ====================================================
 */

function mapEmailFromDB(
  email: any
): Email {
  return {
    id: email.id,

    userId: email.user_id,

    accountId: email.account_id,

    gmailMessageId:
      email.gmail_message_id,

    senderName:
      email.sender_name,

    senderEmail:
      email.sender_email,

    subject:
      email.subject,

    body:
      email.body,

    htmlBody:
      email.html_body ?? null,

    images:
      email.images ?? [],

    preview:
      email.preview,

    receivedAt:
      email.received_at,

    isRead:
      email.is_read,

    isStarred:
      email.is_starred,

    isImportant:
      email.is_important,

    /*
     * Trash status
     */
    isTrash:
      email.is_trash ?? false,

    createdAt:
      email.created_at,

    updatedAt:
      email.updated_at,
  };
}

/*
 * ====================================================
 * GET ALL EMAILS
 * ====================================================
 */

export async function getEmails(): Promise<
  Email[]
> {
  const {
    data: { user },
  } =
    await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const {
    data,
    error,
  } =
    await supabase
      .from("emails")
      .select("*")
      .eq("user_id", user.id)
      .order("received_at", {
        ascending: false,
      });

  if (error) {
    throw error;
  }

  return (data ?? []).map(
    mapEmailFromDB
  );
}

/*
 * ====================================================
 * GET EMAILS BY ACCOUNT
 * ====================================================
 */

export async function getEmailsByAccount(
  accountId: string
): Promise<Email[]> {
  console.log(
    "[EmailStartup] Supabase email query started",
    Date.now(),
    accountId
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const {
    data,
    error,
  } = await supabase
    .from("emails")
    .select(`
      id,
      user_id,
      account_id,
      gmail_message_id,
      sender_name,
      sender_email,
      subject,
      body,
      html_body,
      images,
      preview,
      received_at,
      is_read,
      is_starred,
      is_important,
      is_trash,
      created_at,
      updated_at
    `)
    .eq("user_id", user.id)
    .eq("account_id", accountId)
    .order("received_at", {
      ascending: false,
    })
    .limit(100);

  if (error) {
    throw error;
  }

  console.log(
    "[EmailStartup] Supabase email query completed",
    Date.now(),
    accountId,
    (data ?? []).length
  );

  return (data ?? []).map(
    mapEmailFromDB
  );
}

/*
 * ====================================================
 * GET SINGLE EMAIL
 * ====================================================
 */

export async function getEmail(
  id: string
): Promise<Email | null> {
  const {
    data,
    error,
  } =
    await supabase
      .from("emails")
      .select("*")
      .eq("id", id)
      .single();

  if (error) {
    throw error;
  }

  return data
    ? mapEmailFromDB(data)
    : null;
}

/*
 * ====================================================
 * MARK READ / UNREAD
 * ====================================================
 */

export async function updateEmailReadStatus(
  id: string,
  isRead: boolean
) {
  const {
    error,
  } =
    await supabase
      .from("emails")
      .update({
        is_read: isRead,

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", id);

  if (error) {
    throw error;
  }
}

/*
 * ====================================================
 * STAR / UNSTAR
 * ====================================================
 */

export async function updateEmailStarred(
  id: string,
  isStarred: boolean
) {
  const {
    error,
  } =
    await supabase
      .from("emails")
      .update({
        is_starred:
          isStarred,

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", id);

  if (error) {
    throw error;
  }
}

/*
 * ====================================================
 * IMPORTANT / NOT IMPORTANT
 * ====================================================
 */

export async function updateEmailImportant(
  id: string,
  isImportant: boolean
) {
  const {
    error,
  } =
    await supabase
      .from("emails")
      .update({
        is_important:
          isImportant,

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", id);

  if (error) {
    throw error;
  }
}

/*
 * ====================================================
 * MOVE EMAIL TO TRASH
 * ====================================================
 *
 * IMPORTANT:
 *
 * We DO NOT delete the Supabase row.
 *
 * 1. Find the Gmail message.
 * 2. Move it to Gmail Trash.
 * 3. Mark is_trash = true locally.
 *
 * This allows the Trash filter to display it.
 * ====================================================
 */

export async function deleteEmail(
  id: string
) {
  /*
   * Get the email first.
   */
  const {
    data: email,
    error: fetchError,
  } =
    await supabase
      .from("emails")
      .select(
        "id, account_id, gmail_message_id"
      )
      .eq("id", id)
      .single();

  if (fetchError) {
    throw fetchError;
  }

  if (!email) {
    throw new Error(
      "Email not found."
    );
  }

  /*
   * Make sure Gmail message exists.
   */
  if (
    !email.account_id ||
    !email.gmail_message_id
  ) {
    throw new Error(
      "Gmail account or message ID is missing."
    );
  }

  /*
   * Move Gmail message to Trash.
   */
  await moveGmailMessageToTrash(
    email.gmail_message_id,
    email.account_id
  );

  /*
   * Mark locally as Trash.
   *
   * DO NOT delete the row.
   */
  const {
    error: updateError,
  } =
    await supabase
      .from("emails")
      .update({
        is_trash: true,

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", id);

  if (updateError) {
    throw updateError;
  }

  console.log(
    "Email moved to Trash:",
    id
  );
}

/*
 * ====================================================
 * SYNC GMAIL EMAILS
 * ====================================================
 */

export async function syncGmailEmails(
  accountId: string
): Promise<GmailSyncResult> {
  if (activeGmailSyncs.has(accountId)) {
    console.log(
      "Gmail sync already running; skipping:",
      accountId
    );

    return {
      hasChanges: false,
      skipped: true,
    };
  }

  const syncPromise =
    syncGmailEmailsWithRetry(accountId);

  activeGmailSyncs.set(
    accountId,
    syncPromise
  );

  try {
    return await syncPromise;
  } finally {
    if (
      activeGmailSyncs.get(accountId) ===
      syncPromise
    ) {
      activeGmailSyncs.delete(accountId);
    }
  }
}

async function syncGmailEmailsOnce(
  accountId: string
): Promise<GmailSyncResult> {
  /*
   * Get LifePilot user.
   */
  const {
    data: { user },
  } =
    await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "User not logged in"
    );
  }

  /*
   * Verify Gmail account.
   */
  const {
    data: gmailAccount,
    error: accountError,
  } =
    await supabase
      .from("email_accounts")
      .select("*")
      .eq("id", accountId)
      .eq("user_id", user.id)
      .eq("provider", "gmail")
      .eq("is_connected", true)
      .single();

  if (accountError) {
    throw accountError;
  }

  if (!gmailAccount) {
    throw new Error(
      "Selected Gmail account is not connected."
    );
  }

  console.log(
    "Syncing Gmail account:",
    gmailAccount.email
  );

  const createRows = (
    gmailEmails: Awaited<
      ReturnType<
        typeof getRecentGmailEmails
      >
    >
  ) =>
    gmailEmails.map(
      (email) => ({
        user_id: user.id,
        account_id: accountId,
        gmail_message_id:
          email.gmailMessageId,
        sender_name: email.senderName,
        sender_email: email.senderEmail,
        subject: email.subject,
        body: email.body,
        html_body: email.htmlBody,
        images: email.images ?? [],
        preview: email.preview,
        received_at: email.receivedAt,
        is_read: email.isRead,
        is_starred: email.isStarred,
        is_important: email.isImportant,
        is_trash: email.isTrash,
        updated_at:
          new Date().toISOString(),
      })
    );

  const upsertEmails = async (
    gmailEmails: Awaited<
      ReturnType<
        typeof getRecentGmailEmails
      >
    >
  ) => {
    const rows =
      createRows(gmailEmails);

    if (!rows.length) {
      return;
    }

    const {
      error,
    } =
      await supabase
        .from("emails")
        .upsert(rows, {
          onConflict:
            "user_id,account_id,gmail_message_id",
        });

    if (error) {
      throw error;
    }
  };

  const saveHistoryId = async (
    historyId: string
  ) => {
    const {
      error,
    } =
      await supabase
        .from("email_accounts")
        .update({
          gmail_history_id: historyId,
          updated_at:
            new Date().toISOString(),
        })
        .eq("id", accountId)
        .eq("user_id", user.id);

    if (error) {
      throw error;
    }
  };

  const performFullSync = async (
    historyExpired = false
  ): Promise<GmailSyncResult> => {
    /*
     * Capture the cursor first. Any changes that occur
     * during this import will be included by the next
     * incremental sync instead of being missed.
     */
    const historyId =
      await getCurrentGmailHistoryId(
        accountId
      );

    const gmailEmails =
      await getRecentGmailEmails(
        accountId
      );

    await upsertEmails(gmailEmails);

    /*
     * Advance the cursor only after all email writes
     * have completed successfully.
     */
    await saveHistoryId(historyId);

    return {
      hasChanges: gmailEmails.length > 0,
      historyExpired,
      added: gmailEmails.length,
      updated: 0,
      deleted: 0,
    };
  };

  const historyId =
    gmailAccount.gmail_history_id as
      | string
      | null
      | undefined;

  /*
   * First sync for this Gmail account.
   */
  if (!historyId) {
    return performFullSync();
  }

  const history =
    await getGmailHistoryChanges(
      accountId,
      historyId
    );

  /*
   * Gmail history is retained for a limited period.
   * A 404 means the saved cursor cannot be used, so run
   * a controlled per-account full resync.
   */
  if (history.historyExpired) {
    return performFullSync(true);
  }

  const messageIds = [
    ...new Set([
      ...history.addedMessageIds,
      ...history.changedMessageIds,
    ]),
  ];

  const changedEmails =
    await getGmailEmailsByIds(
      accountId,
      messageIds
    );

  await upsertEmails(changedEmails);

  let deleted = 0;

  if (history.deletedMessageIds.length) {
    const {
      error,
    } =
      await supabase
        .from("emails")
        .delete()
        .eq("user_id", user.id)
        .eq("account_id", accountId)
        .in(
          "gmail_message_id",
          history.deletedMessageIds
        );

    if (error) {
      throw error;
    }

    deleted =
      history.deletedMessageIds.length;
  }

  /*
   * The cursor moves only after message updates and
   * deletions have both completed.
   */
  await saveHistoryId(
    history.latestHistoryId
  );

  const added = changedEmails.filter(
    (email) =>
      history.addedMessageIds.includes(
        email.gmailMessageId
      )
  ).length;

  const updated =
    changedEmails.length - added;

  return {
    hasChanges:
      changedEmails.length > 0 ||
      deleted > 0,
    added,
    updated,
    deleted,
  };
}
