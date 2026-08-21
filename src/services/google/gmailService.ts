import {
  getGoogleProviderToken,
  refreshGoogleProviderToken,
} from "@/services/supabase/auth";

const GMAIL_API =
  "https://gmail.googleapis.com/gmail/v1/users/me";

/*
 * ====================================================
 * TYPES
 * ====================================================
 */

interface GmailMessageListResponse {
  messages?: {
    id: string;
    threadId: string;
  }[];

  nextPageToken?: string;

  resultSizeEstimate?: number;
}

interface GmailProfileResponse {
  historyId?: string;
}

interface GmailHistoryResponse {
  history?: GmailHistoryRecord[];

  nextPageToken?: string;

  historyId?: string;
}

interface GmailHistoryRecord {
  messagesAdded?: GmailHistoryMessageChange[];

  messagesDeleted?: GmailHistoryMessageChange[];

  labelsAdded?: GmailHistoryLabelChange[];

  labelsRemoved?: GmailHistoryLabelChange[];
}

interface GmailHistoryMessageChange {
  message: {
    id: string;
  };
}

interface GmailHistoryLabelChange {
  message: {
    id: string;
  };

  labelIds?: string[];
}

interface GmailMessageResponse {
  id: string;

  threadId: string;

  labelIds?: string[];

  payload?: GmailPart;

  internalDate?: string;

  snippet?: string;
}

export interface GmailPart {
  mimeType?: string;

  filename?: string;

  headers?: {
    name: string;
    value: string;
  }[];

  body?: {
    data?: string;
    size?: number;
    attachmentId?: string;
  };

  parts?: GmailPart[];
}

export class GmailApiError extends Error {
  status: number;

  constructor(
    status: number,
    message: string
  ) {
    super(message);

    this.name = "GmailApiError";

    this.status = status;
  }
}

export interface GmailHistoryChanges {
  historyExpired: boolean;

  latestHistoryId: string;

  addedMessageIds: string[];

  changedMessageIds: string[];

  deletedMessageIds: string[];
}

/*
 * ====================================================
 * GET GOOGLE ACCESS TOKEN
 * ====================================================
 */

async function getAccessToken(
  accountId: string
) {
  if (!accountId) {
    throw new Error(
      "Gmail account ID is required."
    );
  }

  const token =
    await getGoogleProviderToken(
      accountId
    );

  if (!token) {
    /*
     * IMPORTANT:
     *
     * Do not call reconnect automatically.
     *
     * The caller/UI decides whether the user
     * needs to reconnect.
     */

    throw new Error(
      "Google Gmail access token not available for this account. Please reconnect the account."
    );
  }

  return token;
}

/*
 * ====================================================
 * GMAIL FETCH
 * ====================================================
 *
 * Every Gmail API request:
 *
 * 1. Uses the account-specific access token.
 * 2. If access token expired → refresh it.
 * 3. Retry exactly once.
 * 4. If refresh fails with invalid_grant →
 *    let the caller handle reconnect.
 *
 * We NEVER automatically start OAuth here.
 * ====================================================
 */

async function gmailFetch(
  endpoint: string,
  accountId: string
) {
  if (!accountId) {
    throw new Error(
      "Gmail account ID is required."
    );
  }

  let token =
    await getAccessToken(
      accountId
    );

  const request =
    async (
      accessToken: string
    ) => {
      return fetch(
        `${GMAIL_API}${endpoint}`,
        {
          method: "GET",

          headers: {
            Authorization:
              `Bearer ${accessToken}`,

            Accept:
              "application/json",
          },
        }
      );
    };

  /*
   * ==================================================
   * FIRST REQUEST
   * ==================================================
   */

  let response =
    await request(token);

  /*
   * ==================================================
   * ACCESS TOKEN EXPIRED
   * ==================================================
   */

  if (
    response.status === 401
  ) {
    console.log(
      "Gmail access token expired.",
      "Refreshing account:",
      accountId
    );

    /*
     * Refresh using the refresh token belonging
     * specifically to this Gmail account.
     */

    token =
      await refreshGoogleProviderToken(
        accountId
      );

    /*
     * Retry once with the new access token.
     */

    response =
      await request(token);
  }

  /*
   * ==================================================
   * API ERROR
   * ==================================================
   */

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new GmailApiError(
      response.status,
      `Gmail API error ${response.status}: ${errorText}`
    );
  }

  return response.json();
}

/*
 * ====================================================
 * GMAIL PROFILE
 * ====================================================
 */

export async function getGmailProfile(
  accountId: string
) {
  return gmailFetch(
    "/profile",
    accountId
  );
}

/*
 * ====================================================
 * GET CURRENT MAILBOX HISTORY ID
 * ====================================================
 */

export async function getCurrentGmailHistoryId(
  accountId: string
): Promise<string> {
  const profile =
    (await getGmailProfile(
      accountId
    )) as GmailProfileResponse;

  if (!profile.historyId) {
    throw new Error(
      "Gmail mailbox history ID is unavailable."
    );
  }

  return profile.historyId;
}

/*
 * ====================================================
 * GET INCREMENTAL MAILBOX HISTORY
 * ====================================================
 */

export async function getGmailHistoryChanges(
  accountId: string,
  startHistoryId: string
): Promise<GmailHistoryChanges> {
  const addedMessageIds = new Set<string>();
  const changedMessageIds = new Set<string>();
  const deletedMessageIds = new Set<string>();

  let pageToken:
    | string
    | undefined;

  let latestHistoryId =
    startHistoryId;

  try {
    do {
      const endpoint =
        `/history?startHistoryId=${encodeURIComponent(
          startHistoryId
        )}&maxResults=500` +
        (pageToken
          ? `&pageToken=${encodeURIComponent(
              pageToken
            )}`
          : "");

      const data =
        (await gmailFetch(
          endpoint,
          accountId
        )) as GmailHistoryResponse;

      if (data.historyId) {
        latestHistoryId =
          data.historyId;
      }

      for (const record of data.history ?? []) {
        for (
          const change of
            record.messagesAdded ?? []
        ) {
          addedMessageIds.add(
            change.message.id
          );
        }

        for (
          const change of
            record.messagesDeleted ?? []
        ) {
          deletedMessageIds.add(
            change.message.id
          );
        }

        for (
          const change of [
            ...(record.labelsAdded ?? []),
            ...(record.labelsRemoved ?? []),
          ]
        ) {
          changedMessageIds.add(
            change.message.id
          );
        }
      }

      pageToken = data.nextPageToken;
    } while (pageToken);
  } catch (error) {
    if (
      error instanceof GmailApiError &&
      error.status === 404
    ) {
      return {
        historyExpired: true,
        latestHistoryId:
          startHistoryId,
        addedMessageIds: [],
        changedMessageIds: [],
        deletedMessageIds: [],
      };
    }

    throw error;
  }

  for (const id of deletedMessageIds) {
    addedMessageIds.delete(id);
    changedMessageIds.delete(id);
  }

  return {
    historyExpired: false,
    latestHistoryId,
    addedMessageIds: [
      ...addedMessageIds,
    ],
    changedMessageIds: [
      ...changedMessageIds,
    ],
    deletedMessageIds: [
      ...deletedMessageIds,
    ],
  };
}

/*
 * ====================================================
 * GET MESSAGE IDS BY QUERY
 * ====================================================
 */

export async function getGmailMessageIdsByQuery(
  accountId: string,
  query: string
) {
  const allMessages: {
    id: string;
    threadId: string;
  }[] = [];

  let pageToken:
    | string
    | undefined;

  do {
    const endpoint =
      `/messages?q=${encodeURIComponent(
        query
      )}&maxResults=500` +
      (pageToken
        ? `&pageToken=${encodeURIComponent(
            pageToken
          )}`
        : "");

    const data =
      (await gmailFetch(
        endpoint,
        accountId
      )) as GmailMessageListResponse;

    if (data.messages) {
      allMessages.push(
        ...data.messages
      );
    }

    pageToken =
      data.nextPageToken;
  } while (pageToken);

  return allMessages;
}

/*
 * ====================================================
 * GET INBOX MESSAGE IDS
 * ====================================================
 */

export async function getGmailMessageIds(
  accountId: string
) {
  const messages =
    await getGmailMessageIdsByQuery(
      accountId,
      "in:inbox"
    );

  console.log(
    "Total Inbox Gmail messages:",
    messages.length
  );

  return messages;
}

/*
 * ====================================================
 * GET TRASH MESSAGE IDS
 * ====================================================
 */

export async function getGmailTrashMessageIds(
  accountId: string
) {
  const messages =
    await getGmailMessageIdsByQuery(
      accountId,
      "in:trash"
    );

  console.log(
    "Total Trash Gmail messages:",
    messages.length
  );

  return messages;
}

/*
 * ====================================================
 * GET COMPLETE MESSAGE
 * ====================================================
 */

export async function getGmailMessage(
  id: string,
  accountId: string
): Promise<GmailMessageResponse> {
  return gmailFetch(
    `/messages/${encodeURIComponent(
      id
    )}?format=full`,
    accountId
  );
}

/*
 * ====================================================
 * GET HEADER
 * ====================================================
 */

function getHeader(
  message: GmailMessageResponse,
  name: string
) {
  const header =
    message.payload?.headers?.find(
      (item) =>
        item.name.toLowerCase() ===
        name.toLowerCase()
    );

  return header?.value ?? "";
}

/*
 * ====================================================
 * BASE64 URL DECODER
 * ====================================================
 */

export function decodeBase64Url(
  data: string
) {
  try {
    const normalized =
      data
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const padded =
      normalized +
      "=".repeat(
        (4 -
          (normalized.length %
            4)) %
          4
      );

    const binary =
      atob(padded);

    const bytes =
      new Uint8Array(
        binary.length
      );

    for (
      let i = 0;
      i < binary.length;
      i++
    ) {
      bytes[i] =
        binary.charCodeAt(i);
    }

    return new TextDecoder().decode(
      bytes
    );
  } catch {
    return "";
  }
}

/*
 * ====================================================
 * HTML → TEXT
 * ====================================================
 */

function htmlToText(
  html: string
) {
  return html
    .replace(
      /<style[\s\S]*?<\/style>/gi,
      ""
    )
    .replace(
      /<script[\s\S]*?<\/script>/gi,
      ""
    )
    .replace(
      /<br\s*\/?>/gi,
      "\n"
    )
    .replace(
      /<\/p>/gi,
      "\n\n"
    )
    .replace(
      /<\/div>/gi,
      "\n"
    )
    .replace(
      /<[^>]+>/g,
      ""
    )
    .replace(
      /&nbsp;/gi,
      " "
    )
    .replace(
      /&amp;/gi,
      "&"
    )
    .replace(
      /&lt;/gi,
      "<"
    )
    .replace(
      /&gt;/gi,
      ">"
    )
    .replace(
      /\n{3,}/g,
      "\n\n"
    )
    .trim();
}

/*
 * ====================================================
 * EMAIL CONTENT
 * ====================================================
 */

interface ExtractedEmailContent {
  plainText: string;
  html: string;
  images: GmailImage[];
}

export interface GmailImage {
  contentId?: string;
  attachmentId?: string;
  mimeType: string;
  filename?: string;
  data?: string;
}

function extractEmailContent(
  part?: GmailPart
): ExtractedEmailContent {
  if (!part) {
    return {
      plainText: "",
      html: "",
      images: [],
    };
  }

  let plainText = "";
  let html = "";

  const images: GmailImage[] = [];

  /*
   * Plain text
   */

  if (
    part.mimeType ===
      "text/plain" &&
    part.body?.data
  ) {
    plainText =
      decodeBase64Url(
        part.body.data
      );
  }

  /*
   * HTML
   */

  if (
    part.mimeType ===
      "text/html" &&
    part.body?.data
  ) {
    html =
      decodeBase64Url(
        part.body.data
      );
  }

  /*
   * Images
   */

  if (
    part.mimeType?.startsWith(
      "image/"
    )
  ) {
    const contentId =
      part.headers?.find(
        (header) =>
          header.name.toLowerCase() ===
          "content-id"
      )?.value;

    images.push({
      contentId:
        contentId?.replace(
          /^<|>$/g,
          ""
        ),

      attachmentId:
        part.body?.attachmentId,

      mimeType:
        part.mimeType,

      filename:
        part.filename,

      data:
        part.body?.data,
    });
  }

  /*
   * Multipart email
   */

  if (
    part.parts?.length
  ) {
    for (
      const child of part.parts
    ) {
      const childContent =
        extractEmailContent(
          child
        );

      if (
        !plainText &&
        childContent.plainText
      ) {
        plainText =
          childContent.plainText;
      }

      if (
        !html &&
        childContent.html
      ) {
        html =
          childContent.html;
      }

      images.push(
        ...childContent.images
      );
    }
  }

  return {
    plainText,
    html,
    images,
  };
}

/*
 * ====================================================
 * CONVERT GMAIL MESSAGE
 * ====================================================
 */

export function mapGmailMessage(
  message: GmailMessageResponse
) {
  const from =
    getHeader(
      message,
      "From"
    );

  const subject =
    getHeader(
      message,
      "Subject"
    );

  const date =
    getHeader(
      message,
      "Date"
    );

  let senderName = from;

  let senderEmail = "";

  const match =
    from.match(
      /^(.*?)\s*<(.+)>$/
    );

  if (match) {
    senderName =
      match[1]
        .replace(
          /^"|"$/g,
          ""
        )
        .trim();

    senderEmail =
      match[2].trim();
  } else {
    senderEmail =
      from.trim();
  }

  const content =
    extractEmailContent(
      message.payload
    );

  const plainText =
    content.plainText ||
    (content.html
      ? htmlToText(
          content.html
        )
      : "") ||
    message.snippet ||
    "";

  const labelIds =
    message.labelIds ?? [];

  return {
    gmailMessageId:
      message.id,

    senderName:
      senderName ||
      senderEmail,

    senderEmail,

    subject:
      subject ||
      "(No subject)",

    body:
      plainText,

    htmlBody:
      content.html || null,

    images:
      content.images,

    preview:
      message.snippet ||
      plainText.slice(
        0,
        150
      ),

    receivedAt:
      message.internalDate
        ? new Date(
            Number(
              message.internalDate
            )
          ).toISOString()
        : date
        ? new Date(
            date
          ).toISOString()
        : new Date().toISOString(),

    isRead:
      !labelIds.includes(
        "UNREAD"
      ),

    isStarred:
      labelIds.includes(
        "STARRED"
      ),

    isImportant:
      labelIds.includes(
        "IMPORTANT"
      ),

    isTrash:
      labelIds.includes(
        "TRASH"
      ),
  };
}

/*
 * ====================================================
 * FETCH ALL GMAIL EMAILS
 * ====================================================
 */

export async function getRecentGmailEmails(
  accountId: string
) {
  const messages =
    await getGmailMessageIds(
      accountId
    );

  return getGmailEmailsByIds(
    accountId,
    messages.map(
      (message) => message.id
    )
  );
}

/*
 * ====================================================
 * FETCH SPECIFIC GMAIL EMAILS
 * ====================================================
 */

export async function getGmailEmailsByIds(
  accountId: string,
  messageIds: string[]
) {
  console.log(
    "Fetching full Gmail messages:",
    messageIds.length
  );

  const results: ReturnType<
    typeof mapGmailMessage
  >[] = [];

  const batchSize = 20;

  for (
    let i = 0;
    i < messageIds.length;
    i += batchSize
  ) {
    const batch =
      messageIds.slice(
        i,
        i + batchSize
      );

      const fullMessages =
      await Promise.all(
        batch.map(
          async (messageId) => {
            try {
              return await getGmailMessage(
                messageId,
                accountId
              );
            } catch (error) {
              /*
               * A message can disappear between the
               * History API response and this fetch.
               */
              if (
                error instanceof GmailApiError &&
                error.status === 404
              ) {
                return null;
              }

              throw error;
            }
          }
        )
      );

    results.push(
      ...fullMessages
        .filter(
          (
            message
          ): message is GmailMessageResponse =>
            message !== null
        )
        .map(mapGmailMessage)
    );

    console.log(
      `Fetched ${Math.min(
        i + batchSize,
        messageIds.length
      )}/${messageIds.length}`
    );
  }

  return results;
}

/*
 * ====================================================
 * MODIFY GMAIL MESSAGE
 * ====================================================
 */

async function modifyGmailMessage(
  messageId: string,
  accountId: string,
  body: {
    addLabelIds?: string[];
    removeLabelIds?: string[];
  }
) {
  if (
    !messageId ||
    !accountId
  ) {
    throw new Error(
      "Gmail message ID and account ID are required."
    );
  }

  const endpoint =
    `/messages/${encodeURIComponent(
      messageId
    )}/modify`;

  const request =
    async (
      accessToken: string
    ) => {
      return fetch(
        `${GMAIL_API}${endpoint}`,
        {
          method: "POST",

          headers: {
            Authorization:
              `Bearer ${accessToken}`,

            "Content-Type":
              "application/json",

            Accept:
              "application/json",
          },

          body:
            JSON.stringify(body),
        }
      );
    };

  let token =
    await getAccessToken(
      accountId
    );

  let response =
    await request(token);

  if (
    response.status === 401
  ) {
    console.log(
      "Gmail token expired while modifying message. Refreshing..."
    );

    token =
      await refreshGoogleProviderToken(
        accountId
      );

    response =
      await request(token);
  }

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      `Unable to modify Gmail message: ${errorText}`
    );
  }

  return response.json();
}

/*
 * ====================================================
 * MOVE GMAIL MESSAGE TO TRASH
 * ====================================================
 */

export async function moveGmailMessageToTrash(
  messageId: string,
  accountId: string
) {
  return modifyGmailMessage(
    messageId,
    accountId,
    {
      addLabelIds: [
        "TRASH",
      ],

      removeLabelIds: [
        "INBOX",
      ],
    }
  );
}

/*
 * ====================================================
 * MARK READ
 * ====================================================
 */

export async function markGmailMessageAsRead(
  messageId: string,
  accountId: string
) {
  return modifyGmailMessage(
    messageId,
    accountId,
    {
      removeLabelIds: [
        "UNREAD",
      ],
    }
  );
}

/*
 * ====================================================
 * MARK UNREAD
 * ====================================================
 */

export async function markGmailMessageAsUnread(
  messageId: string,
  accountId: string
) {
  return modifyGmailMessage(
    messageId,
    accountId,
    {
      addLabelIds: [
        "UNREAD",
      ],
    }
  );
}

/*
 * ====================================================
 * STAR / UNSTAR
 * ====================================================
 */

export async function updateGmailMessageStarred(
  messageId: string,
  accountId: string,
  starred: boolean
) {
  return modifyGmailMessage(
    messageId,
    accountId,
    starred
      ? {
          addLabelIds: [
            "STARRED",
          ],
        }
      : {
          removeLabelIds: [
            "STARRED",
          ],
        }
  );
}

/*
 * ====================================================
 * IMPORTANT / NOT IMPORTANT
 * ====================================================
 */

export async function updateGmailMessageImportant(
  messageId: string,
  accountId: string,
  important: boolean
) {
  return modifyGmailMessage(
    messageId,
    accountId,
    important
      ? {
          addLabelIds: [
            "IMPORTANT",
          ],
        }
      : {
          removeLabelIds: [
            "IMPORTANT",
          ],
        }
  );
}

/*
 * ====================================================
 * DELETE / MOVE TO TRASH
 * ====================================================
 */

export async function deleteGmailMessage(
  messageId: string,
  accountId: string
) {
  if (
    !messageId ||
    !accountId
  ) {
    throw new Error(
      "Gmail message ID and account ID are required."
    );
  }

  const endpoint =
    `/messages/${encodeURIComponent(
      messageId
    )}/trash`;

  const request =
    async (
      accessToken: string
    ) => {
      return fetch(
        `${GMAIL_API}${endpoint}`,
        {
          method: "POST",

          headers: {
            Authorization:
              `Bearer ${accessToken}`,

            Accept:
              "application/json",
          },
        }
      );
    };

  let token =
    await getAccessToken(
      accountId
    );

  let response =
    await request(token);

  if (
    response.status === 401
  ) {
    console.log(
      "Gmail token expired while moving message to Trash. Refreshing..."
    );

    token =
      await refreshGoogleProviderToken(
        accountId
      );

    response =
      await request(token);
  }

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      `Unable to move Gmail message to Trash: ${errorText}`
    );
  }

  console.log(
    "Gmail message moved to Trash:",
    messageId
  );

  return true;
}

/*
 * ====================================================
 * GET GMAIL ATTACHMENT
 * ====================================================
 */

export async function getGmailAttachment(
  messageId: string,
  attachmentId: string,
  accountId: string
) {
  return gmailFetch(
    `/messages/${encodeURIComponent(
      messageId
    )}/attachments/${encodeURIComponent(
      attachmentId
    )}`,
    accountId
  );
}

/*
 * ====================================================
 * TEST GMAIL CONNECTION
 * ====================================================
 */

export async function testGmailConnection(
  accountId: string
) {
  const profile =
    await getGmailProfile(
      accountId
    );

  console.log(
    "GMAIL PROFILE:",
    profile
  );

  const emails =
    await getRecentGmailEmails(
      accountId
    );

  console.log(
    "GMAIL EMAILS:",
    emails
  );

  return emails;
}
