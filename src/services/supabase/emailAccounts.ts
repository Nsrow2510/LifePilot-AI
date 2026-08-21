import { supabase } from "@/lib/supabase";
import { EmailAccount } from "@/types/emailAccount";

import {
  getGmailProfile,
} from "../google/gmailService";

/*
 * ----------------------------------------------------
 * Convert Supabase row → EmailAccount
 * ----------------------------------------------------
 */

function mapEmailAccountFromDB(
  account: any
): EmailAccount {
  return {
    id: account.id,

    userId: account.user_id,

    provider: account.provider,

    email: account.email,

    displayName:
      account.display_name,

    isConnected:
      account.is_connected,

    createdAt:
      account.created_at,

    updatedAt:
      account.updated_at,
  };
}

/*
 * ----------------------------------------------------
 * Get all email accounts
 * ----------------------------------------------------
 */

export async function getEmailAccounts(): Promise<
  EmailAccount[]
> {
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
    .from("email_accounts")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", {
      ascending: true,
    });

  if (error) {
    throw error;
  }

  return (data ?? []).map(
    mapEmailAccountFromDB
  );
}

/*
 * ----------------------------------------------------
 * Get one email account
 * ----------------------------------------------------
 */

export async function getEmailAccount(
  accountId: string
): Promise<EmailAccount | null> {
  if (!accountId) {
    throw new Error(
      "Email account ID is required."
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const {
    data,
    error,
  } = await supabase
    .from("email_accounts")
    .select("*")
    .eq("id", accountId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data
    ? mapEmailAccountFromDB(data)
    : null;
}

/*
 * ----------------------------------------------------
 * Add an email account
 * ----------------------------------------------------
 */

export async function addEmailAccount(
  account: {
    provider: EmailAccount["provider"];

    email: string;

    displayName?: string;
  }
): Promise<EmailAccount> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "User not logged in"
    );
  }

  const {
    data,
    error,
  } = await supabase
    .from("email_accounts")
    .insert({
      user_id: user.id,

      provider:
        account.provider,

      email:
        account.email,

      display_name:
        account.displayName ??
        null,

      is_connected: true,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return mapEmailAccountFromDB(
    data
  );
}

/*
 * ----------------------------------------------------
 * Disconnect an email account
 * ----------------------------------------------------
 */

export async function disconnectEmailAccount(
  id: string
) {
  if (!id) {
    throw new Error(
      "Email account ID is required."
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "User not logged in"
    );
  }

  const {
    error,
  } = await supabase
    .from("email_accounts")
    .update({
      is_connected: false,

      updated_at:
        new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    throw error;
  }
}

/*
 * ----------------------------------------------------
 * Delete an email account
 * ----------------------------------------------------
 */

export async function deleteEmailAccount(
  id: string
) {
  if (!id) {
    throw new Error(
      "Email account ID is required."
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "User not logged in"
    );
  }

  const {
    error,
  } = await supabase
    .from("email_accounts")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    throw error;
  }
}

/*
 * ----------------------------------------------------
 * Connect an existing Gmail account
 * ----------------------------------------------------
 *
 * This function is NOT the OAuth function.
 *
 * OAuth is handled by:
 *
 *     services/supabase/auth.ts
 *
 * This function verifies an already registered
 * Gmail account using its account-specific token.
 * ----------------------------------------------------
 */

export async function connectGmailAccount(
  accountId: string
): Promise<EmailAccount> {
  if (!accountId) {
    throw new Error(
      "Gmail account ID is required."
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "User not logged in"
    );
  }

  /*
   * Verify that this Gmail account belongs
   * to the current LifePilot user.
   */
  const {
    data: existing,
    error: existingError,
  } =
    await supabase
      .from("email_accounts")
      .select("*")
      .eq("id", accountId)
      .eq("user_id", user.id)
      .eq("provider", "gmail")
      .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  if (!existing) {
    throw new Error(
      "Gmail account not found."
    );
  }

  /*
   * Verify Gmail access using the token
   * belonging to THIS account.
   */
  const profile =
    await getGmailProfile(
      accountId
    );

  if (!profile?.emailAddress) {
    throw new Error(
      "Unable to determine Gmail address."
    );
  }

  /*
   * Make sure the Gmail account returned
   * by Google matches the selected account.
   */
  if (
    profile.emailAddress.toLowerCase() !==
    existing.email.toLowerCase()
  ) {
    throw new Error(
      "The Google account does not match the selected Gmail account."
    );
  }

  /*
   * Mark account as connected.
   */
  const {
    data,
    error,
  } =
    await supabase
      .from("email_accounts")
      .update({
        is_connected: true,

        display_name:
          profile.emailAddress,

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", accountId)
      .eq("user_id", user.id)
      .select()
      .single();

  if (error) {
    throw error;
  }

  return mapEmailAccountFromDB(
    data
  );
}

/*
 * ----------------------------------------------------
 * Register Gmail account after OAuth
 * ----------------------------------------------------
 *
 * Called by auth.ts after Google OAuth.
 *
 * It:
 *
 * 1. Finds the current LifePilot user
 * 2. Checks whether this Gmail account exists
 * 3. Reactivates it if it exists
 * 4. Creates it if it doesn't exist
 * 5. Returns the complete EmailAccount
 *
 * auth.ts then uses account.id to store
 * Google tokens for this specific Gmail account.
 * ----------------------------------------------------
 */

export async function registerGmailAccount(
  gmailEmail: string
): Promise<EmailAccount> {
  if (!gmailEmail) {
    throw new Error(
      "Gmail email address is required."
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "User not logged in"
    );
  }

  /*
   * Make sure user.id exists before using it
   * in a UUID column.
   */
  if (!user.id) {
    throw new Error(
      "Authenticated user ID is missing."
    );
  }

  const normalizedEmail =
    gmailEmail
      .trim()
      .toLowerCase();

  /*
   * Find existing Gmail account.
   */
  const {
    data: existing,
    error: existingError,
  } =
    await supabase
      .from("email_accounts")
      .select("*")
      .eq("user_id", user.id)
      .eq("provider", "gmail")
      .eq("email", normalizedEmail)
      .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  /*
   * --------------------------------------------------
   * Existing account
   * --------------------------------------------------
   */

  if (existing) {
    if (!existing.id) {
      throw new Error(
        "Existing Gmail account has no account ID."
      );
    }

    const {
      data,
      error,
    } =
      await supabase
        .from("email_accounts")
        .update({
          is_connected: true,

          display_name:
            normalizedEmail,

          updated_at:
            new Date().toISOString(),
        })
        .eq("id", existing.id)
        .eq("user_id", user.id)
        .select()
        .single();

    if (error) {
      throw error;
    }

    if (!data?.id) {
      throw new Error(
        "Gmail account was updated but no account ID was returned."
      );
    }

    return mapEmailAccountFromDB(
      data
    );
  }

  /*
   * --------------------------------------------------
   * Create new Gmail account
   * --------------------------------------------------
   */

  const {
    data,
    error,
  } =
    await supabase
      .from("email_accounts")
      .insert({
        user_id: user.id,

        provider:
          "gmail",

        email:
          normalizedEmail,

        display_name:
          normalizedEmail,

        is_connected:
          true,
      })
      .select()
      .single();

  if (error) {
    throw error;
  }

  /*
   * Make absolutely sure the database
   * returned an account ID.
   */
  if (!data?.id) {
    throw new Error(
      "Gmail account was created but no account ID was returned."
    );
  }

  return mapEmailAccountFromDB(
    data
  );
}