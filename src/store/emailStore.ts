import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  Email,
} from "@/types/email";

import {
  getEmailsByAccount,
  updateEmailReadStatus,
  updateEmailStarred,
  updateEmailImportant,
  deleteEmail as deleteEmailFromDB,
} from "@/services/supabase/email";

import {
  markGmailMessageAsRead,
  markGmailMessageAsUnread,
  updateGmailMessageStarred,
  updateGmailMessageImportant,
} from "@/services/google/gmailService";

const EMAIL_CACHE_PREFIX =
  "lifepilot_email_cache";

function getEmailCacheKey(
  accountId: string
) {
  return `${EMAIL_CACHE_PREFIX}:${accountId}`;
}

async function getCachedEmails(
  accountId: string
): Promise<Email[] | null> {
  try {
    console.log(
      "[EmailStartup] email-cache read started",
      Date.now(),
      accountId
    );

    const stored =
      await AsyncStorage.getItem(
        getEmailCacheKey(accountId)
      );

    console.log(
      "[EmailStartup] email-cache read completed",
      Date.now(),
      accountId,
      stored ? "cache hit" : "cache miss"
    );

    if (!stored) {
      return null;
    }

    const parsed = JSON.parse(stored);

    return Array.isArray(parsed)
      ? parsed as Email[]
      : null;
  } catch (error) {
    console.error(
      "Failed to restore cached emails:",
      error
    );

    return null;
  }
}

async function cacheEmails(
  accountId: string,
  emails: Email[]
) {
  try {
    await AsyncStorage.setItem(
      getEmailCacheKey(accountId),
      JSON.stringify(emails)
    );
  } catch (error) {
    console.error(
      "Failed to cache emails:",
      error
    );
  }
}

interface EmailStore {
  emails: Email[];

  isLoading: boolean;

  isHydrating: boolean;

  selectedEmail: Email | null;

  loadedAccountId:
    | string
    | null;

  load: (
    accountId: string
  ) => Promise<void>;

  selectEmail: (
    email: Email | null
  ) => void;

  markAsRead: (
    id: string,
    isRead?: boolean
  ) => Promise<void>;

  toggleStar: (
    id: string
  ) => Promise<void>;

  toggleImportant: (
    id: string
  ) => Promise<void>;

  deleteEmail: (
    id: string
  ) => Promise<void>;

  clear: () => void;
}

export const useEmailStore =
  create<EmailStore>(
    (set, get) => ({
      emails: [],

      isLoading: false,

      isHydrating: false,

      selectedEmail: null,

      loadedAccountId: null,

      /*
       * ==================================================
       * LOAD EMAILS
       * ==================================================
       *
       * Existing emails are NEVER cleared when
       * refreshing the same account.
       *
       * This means the Email screen can immediately
       * show emails that were already loaded.
       */

      load: async (accountId) => {
  if (!accountId) {
    console.error(
      "Cannot load emails without account ID."
    );
    return;
  }

  const currentState = get();

  /*
   * Prevent duplicate simultaneous loads
   * for the same account.
   */
  if (
    (currentState.isLoading ||
      currentState.isHydrating) &&
    currentState.loadedAccountId === accountId
  ) {
    console.log(
      "Email load already running for:",
      accountId
    );
    return;
  }

  const isDifferentAccount =
    currentState.loadedAccountId !== accountId;

  console.log(
    "===================================="
  );

  console.log("LOADING EMAILS");
  console.log("Account ID:", accountId);
  console.log(
    "Different account:",
    isDifferentAccount
  );

  /*
   * Hydrate the last Supabase result for this account
   * before starting the authoritative database refresh.
   */
  if (isDifferentAccount) {
    set({
      emails: [],
      selectedEmail: null,
      loadedAccountId: accountId,
      isLoading: false,
      isHydrating: true,
    });
  } else {
    set({
      loadedAccountId: accountId,
      isHydrating: true,
    });
  }

  const cachedEmails =
    await getCachedEmails(accountId);

  if (
    get().loadedAccountId !== accountId
  ) {
    return;
  }

  set((state) => ({
    emails:
      cachedEmails ?? state.emails,
    isLoading: true,
    isHydrating: false,
    loadedAccountId: accountId,
  }));

  console.log(
    "[EmailStartup] cached emails committed to Zustand",
    Date.now(),
    accountId,
    cachedEmails?.length ?? 0
  );

  try {
    const emails =
      await getEmailsByAccount(accountId);

    /*
     * Ignore result if user switched accounts
     * while query was running.
     */
    if (
      get().loadedAccountId !== accountId
    ) {
      console.log(
        "Ignoring stale email load for:",
        accountId
      );
      return;
    }

    set({
      emails,
      isLoading: false,
      isHydrating: false,
      loadedAccountId: accountId,
    });

    cacheEmails(
      accountId,
      emails
    );

    console.log(
      "Emails loaded:",
      emails.length
    );
  } catch (error) {
    console.error(
      "Failed to load emails for account:",
      accountId,
      error
    );

    if (
      get().loadedAccountId === accountId
    ) {
      set({
        isLoading: false,
        isHydrating: false,
      });
    }
  }
},

      /*
       * ==================================================
       * SELECT EMAIL
       * ==================================================
       */

      selectEmail: (
        email
      ) => {
        set({
          selectedEmail:
            email,
        });
      },

      /*
       * ==================================================
       * MARK READ / UNREAD
       * ==================================================
       */

      markAsRead: async (
        id,
        isRead = true
      ) => {
        const previousEmail =
          get().emails.find(
            (email) =>
              email.id === id
          );

        if (!previousEmail) {
          return;
        }

        /*
         * Nothing needs changing.
         */

        if (
          previousEmail.isRead ===
          isRead
        ) {
          return;
        }

        /*
         * ==================================================
         * OPTIMISTIC LOCAL UPDATE
         * ==================================================
         */

        set((state) => ({
          emails:
            state.emails.map(
              (email) =>
                email.id === id
                  ? {
                      ...email,
                      isRead,
                    }
                  : email
            ),

          selectedEmail:
            state.selectedEmail
              ?.id === id
              ? {
                  ...state.selectedEmail,
                  isRead,
                }
              : state.selectedEmail,
        }));

        try {
          /*
           * ==================================================
           * SUPABASE
           * ==================================================
           */

          await updateEmailReadStatus(
            id,
            isRead
          );

          /*
           * ==================================================
           * GMAIL
           * ==================================================
           *
           * Update Gmail in background.
           */

          if (
            previousEmail.gmailMessageId &&
            previousEmail.accountId
          ) {
            const gmailPromise =
              isRead
                ? markGmailMessageAsRead(
                    previousEmail.gmailMessageId,
                    previousEmail.accountId
                  )
                : markGmailMessageAsUnread(
                    previousEmail.gmailMessageId,
                    previousEmail.accountId
                  );

            gmailPromise.catch(
              (gmailError) => {
                console.error(
                  "Failed to update Gmail read status:",
                  gmailError
                );
              }
            );
          }
        } catch (error) {
          console.error(
            "Failed to update email read status:",
            error
          );

          /*
           * ==================================================
           * ROLLBACK
           * ==================================================
           */

          set((state) => ({
            emails:
              state.emails.map(
                (email) =>
                  email.id === id
                    ? {
                        ...email,
                        isRead:
                          previousEmail.isRead,
                      }
                    : email
              ),

            selectedEmail:
              state.selectedEmail
                ?.id === id
                ? {
                    ...state.selectedEmail,
                    isRead:
                      previousEmail.isRead,
                  }
                : state.selectedEmail,
          }));

          throw error;
        }
      },

      /*
       * ==================================================
       * STAR / UNSTAR
       * ==================================================
       */

      toggleStar: async (
        id
      ) => {
        const email =
          get().emails.find(
            (item) =>
              item.id === id
          );

        if (!email) {
          return;
        }

        const newValue =
          !email.isStarred;

        /*
         * ==================================================
         * OPTIMISTIC UPDATE
         * ==================================================
         */

        set((state) => ({
          emails:
            state.emails.map(
              (item) =>
                item.id === id
                  ? {
                      ...item,
                      isStarred:
                        newValue,
                    }
                  : item
            ),

          selectedEmail:
            state.selectedEmail
              ?.id === id
              ? {
                  ...state.selectedEmail,
                  isStarred:
                    newValue,
                }
              : state.selectedEmail,
        }));

        try {
          /*
           * Supabase
           */

          await updateEmailStarred(
            id,
            newValue
          );

          /*
           * Gmail
           */

          if (
            email.gmailMessageId &&
            email.accountId
          ) {
            updateGmailMessageStarred(
              email.gmailMessageId,
              email.accountId,
              newValue
            ).catch(
              (gmailError) => {
                console.error(
                  "Failed to update Gmail star:",
                  gmailError
                );
              }
            );
          }
        } catch (error) {
          console.error(
            "Failed to update email star:",
            error
          );

          /*
           * Rollback
           */

          set((state) => ({
            emails:
              state.emails.map(
                (item) =>
                  item.id === id
                    ? {
                        ...item,
                        isStarred:
                          email.isStarred,
                      }
                    : item
              ),

            selectedEmail:
              state.selectedEmail
                ?.id === id
                ? {
                    ...state.selectedEmail,
                    isStarred:
                      email.isStarred,
                  }
                : state.selectedEmail,
          }));

          throw error;
        }
      },

      /*
       * ==================================================
       * IMPORTANT / NOT IMPORTANT
       * ==================================================
       */

      toggleImportant:
        async (id) => {
          const email =
            get().emails.find(
              (item) =>
                item.id === id
            );

          if (!email) {
            return;
          }

          const newValue =
            !email.isImportant;

          /*
           * ==================================================
           * OPTIMISTIC UPDATE
           * ==================================================
           */

          set((state) => ({
            emails:
              state.emails.map(
                (item) =>
                  item.id === id
                    ? {
                        ...item,
                        isImportant:
                          newValue,
                      }
                    : item
              ),

            selectedEmail:
              state.selectedEmail
                ?.id === id
                ? {
                    ...state.selectedEmail,
                    isImportant:
                      newValue,
                  }
                : state.selectedEmail,
          }));

          try {
            /*
             * Supabase
             */

            await updateEmailImportant(
              id,
              newValue
            );

            /*
             * Gmail
             */

            if (
              email.gmailMessageId &&
              email.accountId
            ) {
              updateGmailMessageImportant(
                email.gmailMessageId,
                email.accountId,
                newValue
              ).catch(
                (gmailError) => {
                  console.error(
                    "Failed to update Gmail importance:",
                    gmailError
                  );
                }
              );
            }
          } catch (error) {
            console.error(
              "Failed to update email importance:",
              error
            );

            /*
             * Rollback
             */

            set((state) => ({
              emails:
                state.emails.map(
                  (item) =>
                    item.id === id
                      ? {
                          ...item,
                          isImportant:
                            email.isImportant,
                        }
                      : item
                ),

              selectedEmail:
                state.selectedEmail
                  ?.id === id
                  ? {
                      ...state.selectedEmail,
                      isImportant:
                        email.isImportant,
                    }
                  : state.selectedEmail,
            }));

            throw error;
          }
        },

      /*
 * ==================================================
 * DELETE EMAIL / MOVE TO TRASH
 * ==================================================
 */

deleteEmail:
  async (id) => {
    const email =
      get().emails.find(
        (item) =>
          item.id === id
      );

    if (!email) {
      return;
    }

    /*
     * ==================================================
     * OPTIMISTIC UPDATE
     * ==================================================
     *
     * Mark as Trash locally instead of permanently
     * removing the email from Zustand.
     *
     * This allows the Trash filter to display it.
     */

    set((state) => ({
      emails:
        state.emails.map(
          (item) =>
            item.id === id
              ? {
                  ...item,
                  isTrash: true,
                }
              : item
        ),

      selectedEmail:
        state.selectedEmail
          ?.id === id
          ? {
              ...state.selectedEmail,
              isTrash: true,
            }
          : state.selectedEmail,
    }));

    try {
      /*
       * ==================================================
       * SUPABASE + GMAIL
       * ==================================================
       *
       * deleteEmailFromDB() now:
       *
       * 1. Finds the Gmail message.
       * 2. Moves it to Gmail Trash.
       * 3. Sets is_trash = true in Supabase.
       *
       * We DON'T call deleteGmailMessage() here.
       */

      await deleteEmailFromDB(
        id
      );

      console.log(
        "Email moved to Trash:",
        email.subject
      );
    } catch (error) {
      console.error(
        "Failed to move email to Trash:",
        error
      );

      /*
       * ==================================================
       * ROLLBACK
       * ==================================================
       */

      set((state) => ({
        emails:
          state.emails.map(
            (item) =>
              item.id === id
                ? {
                    ...item,
                    isTrash:
                      email.isTrash,
                  }
                : item
          ),

        selectedEmail:
          state.selectedEmail
            ?.id === id
            ? {
                ...state.selectedEmail,
                isTrash:
                  email.isTrash,
              }
            : state.selectedEmail,
      }));

      throw error;
    }
  },

      /*
       * ==================================================
       * CLEAR
       * ==================================================
       */

      clear: () => {
        set({
          emails: [],

          selectedEmail: null,

          loadedAccountId:
            null,

          isLoading: false,

          isHydrating: false,
        });
      },
    })
  );
