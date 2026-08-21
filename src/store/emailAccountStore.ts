import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  EmailAccount,
} from "@/types/emailAccount";

import {
  getEmailAccounts,
  addEmailAccount,
  disconnectEmailAccount,
  deleteEmailAccount,
} from "@/services/supabase/emailAccounts";

const SELECTED_ACCOUNT_KEY =
  "lifepilot_selected_email_account";

interface EmailAccountStore {
  accounts: EmailAccount[];

  selectedAccount:
    | EmailAccount
    | null;

  restoredAccountId:
    | string
    | null;

  isLoading: boolean;

  reconnectRequired: Record<
    string,
    boolean
  >;

  load: () => Promise<void>;

  selectAccount: (
    account: EmailAccount | null
  ) => void;

  addAccount: (
    account: {
      provider: EmailAccount["provider"];
      email: string;
      displayName?: string;
    }
  ) => Promise<EmailAccount>;

  disconnectAccount: (
    id: string
  ) => Promise<void>;

  deleteAccount: (
    id: string
  ) => Promise<void>;

  markReconnectRequired: (
    accountId: string
  ) => void;

  clearReconnectRequired: (
    accountId: string
  ) => void;

  needsReconnect: (
    accountId: string
  ) => boolean;

  clear: () => void;
}

export const useEmailAccountStore =
  create<EmailAccountStore>(
    (set, get) => ({
      accounts: [],

      selectedAccount: null,

      restoredAccountId: null,

      isLoading: true,

      reconnectRequired: {},

      /*
       * ==================================================
       * LOAD ACCOUNTS
       * ==================================================
       */

      load: async () => {
        try {
          set({
            isLoading: true,
          });

          const accountsPromise =
            getEmailAccounts();

          const savedAccountIdPromise =
            AsyncStorage.getItem(
              SELECTED_ACCOUNT_KEY
            );

          console.log(
            "[EmailStartup] selected-account read started",
            Date.now()
          );

          const savedAccountId =
            await savedAccountIdPromise;

          console.log(
            "[EmailStartup] selected-account read completed",
            Date.now(),
            savedAccountId
              ? "account restored"
              : "no saved account"
          );

          /*
           * Make the persisted account ID available
           * immediately so the email store can hydrate
           * its per-account cache while account metadata
           * continues loading from Supabase.
           */
          if (savedAccountId) {
            set({
              restoredAccountId:
                savedAccountId,
            });

            console.log(
              "[EmailStartup] restored account ID published",
              Date.now(),
              savedAccountId
            );
          }

          const accounts =
            await accountsPromise;

          /*
           * Only accounts that actually exist
           * in Supabase are restored.
           */
          const connectedAccounts =
            accounts.filter(
              (account) =>
                account.isConnected
            );

          const currentSelected =
            get().selectedAccount;

          let selectedAccount:
            | EmailAccount
            | null = null;

          /*
           * ==================================================
           * RESTORE PREVIOUS ACCOUNT
           * ==================================================
           */

          if (savedAccountId) {
            selectedAccount =
              connectedAccounts.find(
                (account) =>
                  account.id ===
                  savedAccountId
              ) ?? null;
          }

          /*
           * ==================================================
           * FALLBACK TO CURRENT ACCOUNT
           * ==================================================
           */

          if (
            !selectedAccount &&
            currentSelected
          ) {
            selectedAccount =
              connectedAccounts.find(
                (account) =>
                  account.id ===
                  currentSelected.id
              ) ?? null;
          }

          /*
           * ==================================================
           * FALLBACK TO FIRST CONNECTED ACCOUNT
           * ==================================================
           */

          if (!selectedAccount) {
            selectedAccount =
              connectedAccounts[0] ??
              null;
          }

          /*
           * ==================================================
           * PERSIST SELECTION
           * ==================================================
           */

          if (
            selectedAccount?.id &&
            selectedAccount.id !== savedAccountId
          ) {
            await AsyncStorage.setItem(
              SELECTED_ACCOUNT_KEY,
              selectedAccount.id
            );
          } else if (
            !selectedAccount &&
            savedAccountId
          ) {
            await AsyncStorage.removeItem(
              SELECTED_ACCOUNT_KEY
            );
          }

          /*
           * ==================================================
           * PRESERVE RECONNECT FLAGS
           * ==================================================
           *
           * Reconnect flags are only kept for accounts
           * that still exist.
           *
           * We do NOT automatically mark accounts as
           * reconnect-required just because the app
           * restarted.
           */

          const existingIds =
            new Set(
              accounts.map(
                (account) =>
                  account.id
              )
            );

          const currentReconnect =
            get().reconnectRequired;

          const reconnectRequired =
            Object.keys(
              currentReconnect
            ).reduce(
              (
                result,
                accountId
              ) => {
                if (
                  existingIds.has(
                    accountId
                  )
                ) {
                  result[
                    accountId
                  ] =
                    currentReconnect[
                      accountId
                    ];
                }

                return result;
              },
              {} as Record<
                string,
                boolean
              >
            );

          /*
           * ==================================================
           * UPDATE STORE
           * ==================================================
           */

          set({
            accounts,

            selectedAccount,

            restoredAccountId: null,

            reconnectRequired,

            isLoading: false,
          });

          console.log(
            "===================================="
          );

          console.log(
            "EMAIL ACCOUNTS LOADED"
          );

          console.log(
            "Total accounts:",
            accounts.length
          );

          console.log(
            "Connected accounts:",
            connectedAccounts.length
          );

          console.log(
            "Selected account:",
            selectedAccount?.email ??
              "None"
          );

          console.log(
            "===================================="
          );
        } catch (error) {
          console.error(
            "Failed to load email accounts:",
            error
          );

          /*
           * IMPORTANT:
           *
           * Do not mark existing Gmail accounts as
           * disconnected when loading fails.
           *
           * A temporary Supabase/network error should
           * not destroy the local account state.
           */

          set({
            isLoading: false,
          });
        }
      },

      /*
       * ==================================================
       * SELECT ACCOUNT
       * ==================================================
       */

      selectAccount: (
        account
      ) => {
        set({
          selectedAccount:
            account,

          restoredAccountId: null,
        });

        if (account?.id) {
          AsyncStorage.setItem(
            SELECTED_ACCOUNT_KEY,
            account.id
          ).catch(
            (error) => {
              console.error(
                "Failed to save selected email account:",
                error
              );
            }
          );
        }
      },

      /*
       * ==================================================
       * ADD ACCOUNT
       * ==================================================
       */

      addAccount: async (
        account
      ) => {
        const newAccount =
          await addEmailAccount(
            account
          );

        set((state) => ({
          accounts: [
            ...state.accounts.filter(
              (item) =>
                item.id !==
                newAccount.id
            ),
            newAccount,
          ],

          selectedAccount:
            newAccount,
        }));

        await AsyncStorage.setItem(
          SELECTED_ACCOUNT_KEY,
          newAccount.id
        );

        return newAccount;
      },

      /*
       * ==================================================
       * MARK RECONNECT REQUIRED
       * ==================================================
       */

      markReconnectRequired: (
        accountId
      ) => {
        if (!accountId) {
          return;
        }

        console.log(
          "Gmail account requires reconnect:",
          accountId
        );

        set((state) => ({
          reconnectRequired: {
            ...state.reconnectRequired,

            [accountId]:
              true,
          },
        }));
      },

      /*
       * ==================================================
       * CLEAR RECONNECT REQUIRED
       * ==================================================
       */

      clearReconnectRequired: (
        accountId
      ) => {
        if (!accountId) {
          return;
        }

        set((state) => {
          const next = {
            ...state.reconnectRequired,
          };

          delete next[
            accountId
          ];

          return {
            reconnectRequired:
              next,
          };
        });
      },

      /*
       * ==================================================
       * CHECK RECONNECT
       * ==================================================
       */

      needsReconnect: (
        accountId
      ) => {
        return (
          get()
            .reconnectRequired[
            accountId
          ] === true
        );
      },

      /*
       * ==================================================
       * DISCONNECT ACCOUNT
       * ==================================================
       */

      disconnectAccount:
        async (id) => {
          await disconnectEmailAccount(
            id
          );

          set((state) => {
            const accounts =
              state.accounts.map(
                (account) =>
                  account.id === id
                    ? {
                        ...account,
                        isConnected:
                          false,
                      }
                    : account
              );

            let selectedAccount =
              state.selectedAccount;

            if (
              selectedAccount?.id ===
              id
            ) {
              selectedAccount =
                accounts.find(
                  (account) =>
                    account.isConnected
                ) ??
                null;
            }

            const reconnectRequired =
              {
                ...state.reconnectRequired,
              };

            delete reconnectRequired[
              id
            ];

            return {
              accounts,
              selectedAccount,
              reconnectRequired,
            };
          });

          const nextAccount =
            get().selectedAccount;

          if (nextAccount) {
            await AsyncStorage.setItem(
              SELECTED_ACCOUNT_KEY,
              nextAccount.id
            );
          } else {
            await AsyncStorage.removeItem(
              SELECTED_ACCOUNT_KEY
            );
          }
        },

      /*
       * ==================================================
       * DELETE ACCOUNT
       * ==================================================
       */

      deleteAccount:
        async (id) => {
          await deleteEmailAccount(
            id
          );

          set((state) => {
            const accounts =
              state.accounts.filter(
                (account) =>
                  account.id !== id
              );

            let selectedAccount =
              state.selectedAccount;

            if (
              selectedAccount?.id ===
              id
            ) {
              selectedAccount =
                accounts.find(
                  (account) =>
                    account.isConnected
                ) ??
                accounts[0] ??
                null;
            }

            const reconnectRequired =
              {
                ...state.reconnectRequired,
              };

            delete reconnectRequired[
              id
            ];

            return {
              accounts,
              selectedAccount,
              reconnectRequired,
            };
          });

          const nextAccount =
            get().selectedAccount;

          if (nextAccount) {
            await AsyncStorage.setItem(
              SELECTED_ACCOUNT_KEY,
              nextAccount.id
            );
          } else {
            await AsyncStorage.removeItem(
              SELECTED_ACCOUNT_KEY
            );
          }
        },

      /*
       * ==================================================
       * CLEAR ON LOGOUT
       * ==================================================
       */

      clear: () => {
        set({
          accounts: [],

          selectedAccount: null,

          restoredAccountId: null,

          reconnectRequired: {},

          isLoading: false,
        });

        AsyncStorage.removeItem(
          SELECTED_ACCOUNT_KEY
        ).catch(
          (error) => {
            console.error(
              "Failed to clear selected email account:",
              error
            );
          }
        );
      },
    })
  );
