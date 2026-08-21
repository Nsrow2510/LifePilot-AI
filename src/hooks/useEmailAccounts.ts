import {
  useEmailAccountStore,
} from "@/store/emailAccountStore";

export function useEmailAccounts() {
  const accounts =
    useEmailAccountStore(
      (state) => state.accounts
    );

  const selectedAccount =
    useEmailAccountStore(
      (state) =>
        state.selectedAccount
    );

  const restoredAccountId =
    useEmailAccountStore(
      (state) =>
        state.restoredAccountId
    );

  const isLoading =
    useEmailAccountStore(
      (state) => state.isLoading
    );

  const reconnectRequired =
    useEmailAccountStore(
      (state) =>
        state.reconnectRequired
    );

  const load =
    useEmailAccountStore(
      (state) => state.load
    );

  const selectAccount =
    useEmailAccountStore(
      (state) =>
        state.selectAccount
    );

  const addAccount =
    useEmailAccountStore(
      (state) =>
        state.addAccount
    );

  const disconnectAccount =
    useEmailAccountStore(
      (state) =>
        state.disconnectAccount
    );

  const deleteAccount =
    useEmailAccountStore(
      (state) =>
        state.deleteAccount
    );

  const markReconnectRequired =
    useEmailAccountStore(
      (state) =>
        state.markReconnectRequired
    );

  const clearReconnectRequired =
    useEmailAccountStore(
      (state) =>
        state.clearReconnectRequired
    );

  const needsReconnect =
    useEmailAccountStore(
      (state) =>
        state.needsReconnect
    );

  const clear =
    useEmailAccountStore(
      (state) => state.clear
    );

  return {
    accounts,

    selectedAccount,

    restoredAccountId,

    isLoading,

    reconnectRequired,

    load,

    selectAccount,

    addAccount,

    disconnectAccount,

    deleteAccount,

    markReconnectRequired,

    clearReconnectRequired,

    needsReconnect,

    clear,
  };
}
