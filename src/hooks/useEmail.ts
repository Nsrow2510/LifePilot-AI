import { useEmailStore } from "@/store/emailStore";

export function useEmail() {
  const emails = useEmailStore(
    (state) => state.emails
  );

  const isLoading = useEmailStore(
    (state) => state.isLoading
  );

  const selectedEmail =
    useEmailStore(
      (state) => state.selectedEmail
    );

  const load = useEmailStore(
    (state) => state.load
  );

  const selectEmail =
    useEmailStore(
      (state) => state.selectEmail
    );

  const markAsRead =
    useEmailStore(
      (state) => state.markAsRead
    );

  const toggleStar =
    useEmailStore(
      (state) => state.toggleStar
    );

  const toggleImportant =
    useEmailStore(
      (state) => state.toggleImportant
    );

  const deleteEmail =
    useEmailStore(
      (state) => state.deleteEmail
    );

  const clear = useEmailStore(
    (state) => state.clear
  );

  return {
    emails,
    isLoading,
    selectedEmail,

    load,
    selectEmail,

    markAsRead,

    toggleStar,
    toggleImportant,

    deleteEmail,

    clear,
  };
}