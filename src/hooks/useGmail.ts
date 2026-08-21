import {
  useCallback,
  useEffect,
  useState,
} from "react";

import * as SecureStore from "expo-secure-store";

import {
  connectGmail,
  reconnectGmail,
} from "@/services/supabase/auth";

import {
  getEmailAccounts,
} from "@/services/supabase/emailAccounts";

import { EmailAccount } from "@/types/emailAccount";

/*
 * ====================================================
 * SECURESTORE KEY
 * ====================================================
 */

const RECONNECT_REQUIRED_KEY =
  "lifepilot_gmail_reconnect_required";

/*
 * ====================================================
 * TYPES
 * ====================================================
 */

type ReconnectRequired =
  Record<string, boolean>;

/*
 * ====================================================
 * LOAD RECONNECT STATE
 * ====================================================
 */

async function loadReconnectRequired(): Promise<
  ReconnectRequired
> {
  try {
    const stored =
      await SecureStore.getItemAsync(
        RECONNECT_REQUIRED_KEY
      );

    if (!stored) {
      return {};
    }

    const parsed =
      JSON.parse(stored);

    if (
      !parsed ||
      typeof parsed !== "object"
    ) {
      return {};
    }

    return parsed as ReconnectRequired;
  } catch (error) {
    console.error(
      "Failed to load Gmail reconnect state:",
      error
    );

    return {};
  }
}

/*
 * ====================================================
 * SAVE RECONNECT STATE
 * ====================================================
 */

async function saveReconnectRequired(
  state: ReconnectRequired
) {
  try {
    await SecureStore.setItemAsync(
      RECONNECT_REQUIRED_KEY,
      JSON.stringify(state)
    );
  } catch (error) {
    console.error(
      "Failed to save Gmail reconnect state:",
      error
    );
  }
}

/*
 * ====================================================
 * USE GMAIL
 * ====================================================
 */

export function useGmail() {
  /*
   * ----------------------------------------------------
   * CONNECTION
   * ----------------------------------------------------
   */

  const [
    isConnected,
    setIsConnected,
  ] = useState(false);

  const [
    isCheckingConnection,
    setIsCheckingConnection,
  ] = useState(true);

  const [
    isConnecting,
    setIsConnecting,
  ] = useState(false);

  /*
   * ----------------------------------------------------
   * RECONNECT
   * ----------------------------------------------------
   */

  const [
    isReconnecting,
    setIsReconnecting,
  ] = useState(false);

  const [
    reconnectingAccountId,
    setReconnectingAccountId,
  ] = useState<string | null>(null);

  /*
   * ----------------------------------------------------
   * RECONNECT REQUIRED
   * ----------------------------------------------------
   */

  const [
    reconnectRequired,
    setReconnectRequired,
  ] = useState<ReconnectRequired>({});

  /*
   * ====================================================
   * LOAD PERSISTED RECONNECT STATE
   * ====================================================
   */

  useEffect(() => {
    let mounted = true;

    async function loadState() {
      const state =
        await loadReconnectRequired();

      if (mounted) {
        setReconnectRequired(state);
      }
    }

    loadState();

    return () => {
      mounted = false;
    };
  }, []);

  /*
   * ====================================================
   * CHECK GMAIL CONNECTION
   * ====================================================
   *
   * IMPORTANT:
   *
   * is_connected in Supabase means that the Gmail
   * account has been connected.
   *
   * We DO NOT mark it disconnected merely because
   * the app was restarted.
   *
   * Google token validity is checked when Gmail API
   * is actually accessed.
   */

  const checkConnection =
    useCallback(async () => {
      try {
        setIsCheckingConnection(true);

        const accounts =
          await getEmailAccounts();

        const gmailAccounts =
          accounts.filter(
            (account) =>
              account.provider === "gmail" &&
              account.isConnected
          );

        const connected =
          gmailAccounts.length > 0;

        setIsConnected(connected);

        /*
         * Restore only actual persisted reconnect
         * warnings.
         *
         * Do NOT create reconnect warnings here.
         */

        const persistedState =
          await loadReconnectRequired();

        /*
         * Remove flags for accounts that no longer
         * exist.
         */

        const existingIds =
          new Set(
            gmailAccounts.map(
              (account) => account.id
            )
          );

        const cleanedState =
          Object.keys(
            persistedState
          ).reduce(
            (
              result,
              accountId
            ) => {
              if (
                existingIds.has(accountId)
              ) {
                result[accountId] =
                  true;
              }

              return result;
            },
            {} as ReconnectRequired
          );

        setReconnectRequired(
          cleanedState
        );

        /*
         * Keep storage clean as well.
         */

        await saveReconnectRequired(
          cleanedState
        );

        return connected;
      } catch (error) {
        console.error(
          "Failed to check Gmail connection:",
          error
        );

        setIsConnected(false);

        return false;
      } finally {
        setIsCheckingConnection(false);
      }
    }, []);

  /*
   * ====================================================
   * CONNECT NEW GMAIL ACCOUNT
   * ====================================================
   */

  const connect =
    useCallback(async () => {
      try {
        setIsConnecting(true);

        console.log(
          "Starting Gmail OAuth..."
        );

        const account =
          await connectGmail();

        if (!account) {
          console.log(
            "Gmail connection cancelled."
          );

          return null;
        }

        /*
         * New account is valid.
         */

        await clearReconnectState(
          account.id
        );

        setReconnectRequired(
          (current) => {
            const next = {
              ...current,
            };

            delete next[account.id];

            return next;
          }
        );

        setIsConnected(true);

        console.log(
          "Gmail account connected:",
          account.email
        );

        return account;
      } catch (error) {
        console.error(
          "Failed to connect Gmail:",
          error
        );

        throw error;
      } finally {
        setIsConnecting(false);
      }
    }, []);

  /*
   * ====================================================
   * RECONNECT EXISTING GMAIL ACCOUNT
   * ====================================================
   */

  const reconnect =
    useCallback(
      async (
        account: EmailAccount
      ) => {
        if (!account?.id) {
          throw new Error(
            "Gmail account ID is required."
          );
        }

        try {
          setIsReconnecting(true);

          setReconnectingAccountId(
            account.id
          );

          console.log(
            "===================================="
          );

          console.log(
            "GMAIL RECONNECT STARTED"
          );

          console.log(
            "Account:",
            account.email
          );

          console.log(
            "Account ID:",
            account.id
          );

          console.log(
            "===================================="
          );

          /*
           * Run Google OAuth.
           */

          const updatedAccount =
            await reconnectGmail(
              account.id
            );

          /*
           * User cancelled OAuth.
           */

          if (!updatedAccount) {
            console.log(
              "Gmail reconnect cancelled."
            );

            return null;
          }

          /*
           * OAuth succeeded.
           *
           * Clear the persistent warning.
           */

          await clearReconnectState(
            account.id
          );

          setReconnectRequired(
            (current) => {
              const next = {
                ...current,
              };

              delete next[account.id];

              return next;
            }
          );

          setIsConnected(true);

          console.log(
            "===================================="
          );

          console.log(
            "GMAIL RECONNECT SUCCESS"
          );

          console.log(
            "Account:",
            updatedAccount.email
          );

          console.log(
            "===================================="
          );

          return updatedAccount;
        } catch (error) {
          console.error(
            "Gmail reconnect failed:",
            error
          );

          /*
           * Only keep the reconnect warning when
           * reconnect itself failed.
           */

          await markReconnectState(
            account.id
          );

          setReconnectRequired(
            (current) => ({
              ...current,
              [account.id]: true,
            })
          );

          throw error;
        } finally {
          setIsReconnecting(false);

          setReconnectingAccountId(
            null
          );
        }
      },
      []
    );

  /*
   * ====================================================
   * MARK RECONNECT REQUIRED
   * ====================================================
   *
   * Called when Gmail actually reports that the
   * Google refresh token is invalid/revoked.
   */

  const markReconnectRequired =
    useCallback(
      async (
        accountId: string
      ) => {
        if (!accountId) {
          return;
        }

        console.log(
          "Marking Gmail account as reconnect-required:",
          accountId
        );

        await markReconnectState(
          accountId
        );

        setReconnectRequired(
          (current) => ({
            ...current,
            [accountId]: true,
          })
        );
      },
      []
    );

  /*
   * ====================================================
   * CLEAR RECONNECT REQUIRED
   * ====================================================
   */

  const clearReconnectRequired =
    useCallback(
      async (
        accountId: string
      ) => {
        if (!accountId) {
          return;
        }

        await clearReconnectState(
          accountId
        );

        setReconnectRequired(
          (current) => {
            const next = {
              ...current,
            };

            delete next[accountId];

            return next;
          }
        );
      },
      []
    );

  /*
   * ====================================================
   * RETURN
   * ====================================================
   */

  return {
    isConnected,

    isCheckingConnection,

    isConnecting,

    isReconnecting,

    reconnectingAccountId,

    reconnectRequired,

    checkConnection,

    connect,

    reconnect,

    markReconnectRequired,

    clearReconnectRequired,
  };
}

/*
 * ====================================================
 * PERSISTENT STATE HELPERS
 * ====================================================
 */

/*
 * ----------------------------------------------------
 * MARK ACCOUNT
 * ----------------------------------------------------
 */

async function markReconnectState(
  accountId: string
) {
  const current =
    await loadReconnectRequired();

  const next = {
    ...current,
    [accountId]: true,
  };

  await saveReconnectRequired(
    next
  );
}

/*
 * ----------------------------------------------------
 * CLEAR ACCOUNT
 * ----------------------------------------------------
 */

async function clearReconnectState(
  accountId: string
) {
  const current =
    await loadReconnectRequired();

  if (!current[accountId]) {
    return;
  }

  const next = {
    ...current,
  };

  delete next[accountId];

  await saveReconnectRequired(
    next
  );
}