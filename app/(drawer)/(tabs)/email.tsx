import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  AlertCircle,
  ChevronDown,
  Mail,
  Search,
  Star,
  Trash2,
} from "lucide-react-native";

import {
  Screen,
} from "@/components";

import EmailCard from "@/components/email/EmailCard";
import EmailAccountPicker from "@/components/email/EmailAccountPicker";

import EmailProviderPicker, {
  EmailProviderOption,
} from "@/components/email/EmailProviderPicker";

import { useEmail } from "@/hooks/useEmail";
import { useAuth } from "@/hooks/useAuth";
import { useGmail } from "@/hooks/useGmail";
import { useEmailAccounts } from "@/hooks/useEmailAccounts";

import {
  syncGmailEmails,
} from "@/services/supabase/email";

import {
  isGoogleReauthorizationRequiredError,
} from "@/services/supabase/auth";

import { useRouter } from "expo-router";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

type EmailFilter =
  | "All"
  | "Unread"
  | "Starred"
  | "Important"
  | "Trash";

export default function EmailScreen() {
  const hasLoggedFirstRender =
    useRef(false);

  if (!hasLoggedFirstRender.current) {
    hasLoggedFirstRender.current = true;

    console.log(
      "[EmailStartup] EmailScreen first render",
      Date.now()
    );
  }

  /*
   * ====================================================
   * EMAIL STORE
   * ====================================================
   */

  const {
    emails,
    isLoading,
    load,
    markAsRead,
    toggleStar,
    toggleImportant,
    deleteEmail,
  } = useEmail();

  /*
   * ====================================================
   * AUTHENTICATION
   * ====================================================
   */

  const { user } = useAuth();

  const router = useRouter();

  /*
   * ====================================================
   * USER INITIAL
   * ====================================================
   */

  const fullName =
    user?.user_metadata?.full_name ??
    user?.user_metadata?.name ??
    user?.email ??
    "U";

  const userInitial =
    fullName.trim().charAt(0).toUpperCase() || "U";

  /*
   * ====================================================
   * EMAIL ACCOUNTS
   * ====================================================
   */

  const {
    accounts,
    selectedAccount,
    restoredAccountId,
    load: loadAccounts,
    selectAccount,
    clearReconnectRequired,
  } = useEmailAccounts();

  const activeAccountId =
    selectedAccount?.id ??
    restoredAccountId;

  useEffect(() => {
    if (emails.length) {
      console.log(
        "[EmailStartup] EmailScreen rendered emails",
        Date.now(),
        emails.length
      );
    }
  }, [emails.length]);

  /*
   * ====================================================
   * GMAIL
   * ====================================================
   */

  const {
    isConnected,
    isCheckingConnection,
    isConnecting,
    reconnectingAccountId,
    reconnectRequired,
    checkConnection,
    connect,
    reconnect,
    markReconnectRequired,
  } = useGmail();

  /*
   * ====================================================
   * LOCAL UI STATE
   * ====================================================
   */

  const [
    accountPickerVisible,
    setAccountPickerVisible,
  ] = useState(false);

  const [
    providerPickerVisible,
    setProviderPickerVisible,
  ] = useState(false);

  const [
    searchQuery,
    setSearchQuery,
  ] = useState("");

  const [
    filter,
    setFilter,
  ] = useState<EmailFilter>("All");

  /*
   * ====================================================
   * CHECK GMAIL CONNECTION
   * ====================================================
   */

  useEffect(() => {
  if (!user) {
    return;
  }

  let cancelled = false;

  const initializeEmail = async () => {
    try {
      /*
       * Load the user's Gmail accounts first.
       * This also restores the previously selected account.
       */
      await loadAccounts();

      if (cancelled) {
        return;
      }

      /*
       * Check whether at least one connected
       * Gmail account exists.
       */
      await checkConnection();
    } catch (error) {
      if (!cancelled) {
        console.error(
          "Failed to initialize email:",
          error
        );
      }
    }
  };

  initializeEmail();

  return () => {
    cancelled = true;
  };
}, [
  user,
  loadAccounts,
  checkConnection,
]);

  /*
   * ====================================================
   * MANUAL EMAIL REFRESH
   * ====================================================
   */

  const loadEmails = useCallback(async () => {
    if (!user || !selectedAccount?.id) {
      return;
    }

    const accountId = selectedAccount.id;
    const accountEmail = selectedAccount.email;

    if (reconnectRequired[accountId]) {
      return;
    }

    try {
      const syncResult =
        await syncGmailEmails(accountId);

      if (syncResult.hasChanges) {
        await load(accountId);
      }

      console.log(
        "Manual email refresh completed:",
        accountEmail
      );
    } catch (error) {
      console.error(
        "Manual Gmail refresh failed:",
        accountEmail,
        error
      );

      if (
        isGoogleReauthorizationRequiredError(
          error
        )
      ) {
        markReconnectRequired(accountId);
      }
    }
  }, [
    user,
    selectedAccount,
    load,
    reconnectRequired,
    markReconnectRequired,
  ]);

  /*
   * ====================================================
   * LOAD STORED MAILBOX
   * ====================================================
   */

  useEffect(() => {
    if (
      !user ||
      !activeAccountId
    ) {
      return;
    }

    const loadStoredMailbox = async () => {
      const accountId = activeAccountId;

      try {
        await load(accountId);
      } catch (error) {
        console.error(
          "Failed to load stored mailbox:",
          error
        );
      }
    };

    loadStoredMailbox();
  }, [
    user,
    activeAccountId,
    load,
  ]);

  /*
   * ====================================================
   * BACKGROUND GMAIL SYNC
   * ====================================================
   */

  useEffect(() => {
    if (
      !user ||
      !isConnected ||
      !selectedAccount?.id
    ) {
      return;
    }

    let cancelled = false;

    const syncMailbox = async () => {
      const accountId = selectedAccount.id;
      const accountEmail = selectedAccount.email;

      if (reconnectRequired[accountId]) {
        return;
      }

      syncGmailEmails(accountId)
        .then(async (syncResult) => {
          if (cancelled) {
            return;
          }

          if (syncResult.hasChanges) {
            await load(accountId);
          }
        })
        .catch((error) => {
          if (cancelled) {
            return;
          }

          console.error(
            "Background Gmail sync failed:",
            accountEmail,
            error
          );

          if (
            isGoogleReauthorizationRequiredError(
              error
            )
          ) {
            markReconnectRequired(accountId);
          }
        });
    };

    syncMailbox();

    return () => {
      cancelled = true;
    };
  }, [
    user,
    isConnected,
    selectedAccount?.id,
    load,
    reconnectRequired,
    markReconnectRequired,
  ]);

  /*
   * ====================================================
   * CONNECT NEW GMAIL ACCOUNT
   * ====================================================
   */

  const handleConnectGmail = useCallback(async () => {
    try {
      const account = await connect();

      if (!account) {
        return;
      }

      if (!account.id) {
        throw new Error(
          "Gmail connected, but no account ID was returned."
        );
      }

      await loadAccounts();

      selectAccount(account);

      setAccountPickerVisible(false);
      setProviderPickerVisible(false);

      await load(account.id);
    } catch (error) {
      console.error(
        "Failed to connect Gmail:",
        error
      );
    }
  }, [
    connect,
    loadAccounts,
    selectAccount,
    load,
  ]);

  /*
   * ====================================================
   * SELECT EMAIL PROVIDER
   * ====================================================
   */

  const handleSelectProvider = useCallback(
    async (
      provider: EmailProviderOption
    ) => {
      setProviderPickerVisible(false);

      if (provider === "gmail") {
        await handleConnectGmail();
        return;
      }

      console.log(
        `${provider} integration is coming soon.`
      );
    },
    [handleConnectGmail]
  );

  /*
   * ====================================================
   * SELECT EMAIL ACCOUNT
   * ====================================================
   */

  const handleSelectAccount = useCallback(
    async (
      account: NonNullable<
        typeof selectedAccount
      >
    ) => {
      if (!account?.id) {
        return;
      }

      const accountId = account.id;

      selectAccount(account);

      setAccountPickerVisible(false);

      try {
        await load(accountId);
      } catch (error) {
        console.error(
          "Failed to load account emails:",
          error
        );
      }
    },
    [selectAccount, load]
  );

  /*
   * ====================================================
   * RECONNECT GMAIL ACCOUNT
   * ====================================================
   */

  const handleReconnect = useCallback(
    async (
      account: NonNullable<
        typeof selectedAccount
      >
    ) => {
      if (!account?.id) {
        return;
      }

      try {
        const updatedAccount =
          await reconnect(account);

        if (!updatedAccount) {
          return;
        }

        selectAccount(updatedAccount);

        await loadAccounts();

        setAccountPickerVisible(false);

        clearReconnectRequired(
          updatedAccount.id
        );

        await load(updatedAccount.id);

        syncGmailEmails(updatedAccount.id)
          .then(async (syncResult) => {
            if (syncResult.hasChanges) {
              await load(
                updatedAccount.id
              );
            }
          })
          .catch((error) => {
            console.error(
              "Reconnected Gmail sync failed:",
              error
            );

            if (
              isGoogleReauthorizationRequiredError(
                error
              )
            ) {
              markReconnectRequired(
                updatedAccount.id
              );
            }
          });
      } catch (error) {
        console.error(
          "Failed to reconnect Gmail:",
          error
        );
      }
    },
    [
      reconnect,
      selectAccount,
      loadAccounts,
      clearReconnectRequired,
      load,
      markReconnectRequired,
    ]
  );

  /*
   * ====================================================
   * FILTER EMAILS
   * ====================================================
   */

  const filteredEmails = useMemo(() => {
    const query =
      searchQuery.trim().toLowerCase();

    return emails.filter((email) => {
      const senderName =
        email.senderName ?? "";

      const senderEmail =
        email.senderEmail ?? "";

      const subject =
        email.subject ?? "";

      const body =
        email.body ?? "";

      const matchesSearch =
        !query ||
        senderName
          .toLowerCase()
          .includes(query) ||
        senderEmail
          .toLowerCase()
          .includes(query) ||
        subject
          .toLowerCase()
          .includes(query) ||
        body
          .toLowerCase()
          .includes(query);

      if (filter === "Trash") {
        return (
          matchesSearch &&
          email.isTrash === true
        );
      }

      if (filter === "All") {
        return (
          matchesSearch &&
          email.isTrash !== true
        );
      }

      if (filter === "Unread") {
        return (
          matchesSearch &&
          email.isTrash !== true &&
          !email.isRead
        );
      }

      if (filter === "Starred") {
        return (
          matchesSearch &&
          email.isTrash !== true &&
          email.isStarred
        );
      }

      if (filter === "Important") {
        return (
          matchesSearch &&
          email.isTrash !== true &&
          email.isImportant
        );
      }

      return matchesSearch;
    });
  }, [
    emails,
    searchQuery,
    filter,
  ]);

  /*
   * ====================================================
   * UNREAD COUNT
   * ====================================================
   */

  const unreadCount = useMemo(
    () =>
      emails.filter(
        (email) =>
          !email.isRead &&
          email.isTrash !== true
      ).length,
    [emails]
  );

  /*
   * ====================================================
   * TRASH COUNT
   * ====================================================
   */

  const trashCount = useMemo(
    () =>
      emails.filter(
        (email) =>
          email.isTrash === true
      ).length,
    [emails]
  );

  /*
   * ====================================================
   * GMAIL NOT CONNECTED
   * ====================================================
   */

  if (
    !isCheckingConnection &&
    !isConnected
  ) {
    return (
      <Screen>
        <View style={styles.page}>
          {/* HEADER */}

          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>
                Email
              </Text>

              <Text style={styles.headerSubtitle}>
                Your inbox, with context
              </Text>
            </View>

            <Pressable
              style={styles.avatar}
              onPress={() =>
                router.push("/more")
              }
            >
              <Text style={styles.avatarText}>
                {userInitial}
              </Text>
            </Pressable>
          </View>

          {/* CONNECT GMAIL CARD */}

          <Pressable
            style={styles.connectCard}
            onPress={handleConnectGmail}
            disabled={isConnecting}
          >
            <View style={styles.connectIcon}>
              <Mail
                size={26}
                color={Colors.white}
                strokeWidth={2.2}
              />
            </View>

            <View style={styles.connectContent}>
              <Text
                style={styles.connectCardTitle}
              >
                Connect Gmail
              </Text>

              <Text
                style={styles.connectCardSubtitle}
              >
                LifePilot will surface what needs your
                attention.
              </Text>
            </View>

            {isConnecting ? (
              <ActivityIndicator
                color={Colors.primary}
              />
            ) : (
              <Text style={styles.connectArrow}>
                →
              </Text>
            )}
          </Pressable>

          {/* SEARCH */}

          <View style={styles.searchBox}>
            <Search
              size={24}
              color={Colors.textSecondary}
              strokeWidth={2.2}
            />

            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search your inbox"
              placeholderTextColor={
                Colors.textSecondary
              }
              style={styles.searchInput}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* FILTERS */}

          <View style={styles.filterRow}>
            <FilterButton
              label="Inbox"
              active={filter === "All"}
              onPress={() =>
                setFilter("All")
              }
            />

            <FilterButton
              label="Unread"
              count={unreadCount}
              active={filter === "Unread"}
              onPress={() =>
                setFilter("Unread")
              }
            />

            <FilterButton
              label="Starred"
              active={filter === "Starred"}
              onPress={() =>
                setFilter("Starred")
              }
            />

            <FilterButton
              label="Important"
              active={
                filter === "Important"
              }
              onPress={() =>
                setFilter("Important")
              }
            />
          </View>

          {/* PRIORITY INBOX */}

          <View style={styles.priorityHeader}>
            <Text style={styles.priorityTitle}>
              Priority inbox
            </Text>

            <Pressable
              onPress={handleConnectGmail}
            >
              <Text style={styles.refreshText}>
                Refresh
              </Text>
            </Pressable>
          </View>

          {/* EMPTY STATE */}

          <View style={styles.gmailEmpty}>
            <View style={styles.gmailEmptyIcon}>
              <Mail
                size={34}
                color={Colors.primary}
                strokeWidth={2}
              />
            </View>

            <Text style={styles.gmailEmptyTitle}>
              Gmail is not connected
            </Text>

            <Text
              style={styles.gmailEmptySubtitle}
            >
              Connect your Google account to see
              messages, summaries, and suggested
              replies here.
            </Text>

            <Pressable
              style={styles.gmailButton}
              onPress={handleConnectGmail}
              disabled={isConnecting}
            >
              {isConnecting ? (
                <ActivityIndicator
                  color={Colors.white}
                />
              ) : (
                <Text
                  style={styles.gmailButtonText}
                >
                  Connect Gmail
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </Screen>
    );
  }

  /*
   * ====================================================
   * GMAIL CONNECTED
   * ====================================================
   */

  return (
    <Screen>
      <View style={styles.page}>
        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>
              Email
            </Text>

            <Text style={styles.headerSubtitle}>
              Your inbox, with context
            </Text>
          </View>

          <Pressable
            style={styles.avatar}
            onPress={() =>
              router.push("/more")
            }
          >
            <Text style={styles.avatarText}>
              {userInitial}
            </Text>
          </Pressable>
        </View>

        {/* CONNECTED ACCOUNT */}

        <Pressable
          onPress={() =>
            setAccountPickerVisible(true)
          }
          style={({ pressed }) => [
            styles.mailboxSelector,
            pressed &&
              styles.mailboxPressed,
          ]}
        >
          <View style={styles.mailboxInfo}>
            <Text style={styles.mailboxTitle}>
              Inbox
            </Text>

            <Text
              style={styles.mailboxAccount}
              numberOfLines={1}
            >
              {selectedAccount?.email ??
                "All Mail"}
            </Text>
          </View>

          <ChevronDown
            size={22}
            color={Colors.textSecondary}
          />
        </Pressable>

        {/* SEARCH */}

        <View style={styles.searchBox}>
          <Search
            size={24}
            color={Colors.textSecondary}
            strokeWidth={2.2}
          />

          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search your inbox"
            placeholderTextColor={
              Colors.textSecondary
            }
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* FILTERS */}

        <View style={styles.filterRow}>
          <FilterButton
            label="Inbox"
            active={filter === "All"}
            onPress={() =>
              setFilter("All")
            }
          />

          <FilterButton
            label="Unread"
            count={unreadCount}
            active={filter === "Unread"}
            onPress={() =>
              setFilter("Unread")
            }
          />

          <FilterButton
            label="Starred"
            active={filter === "Starred"}
            onPress={() =>
              setFilter("Starred")
            }
          />

          <FilterButton
            label="Important"
            active={
              filter === "Important"
            }
            onPress={() =>
              setFilter("Important")
            }
          />
        </View>

        {/* PRIORITY INBOX */}

        <View style={styles.priorityHeader}>
          <Text style={styles.priorityTitle}>
            Priority inbox
          </Text>

          <Pressable onPress={loadEmails}>
            <Text style={styles.refreshText}>
              Refresh
            </Text>
          </Pressable>
        </View>

        {/* EMAIL LIST */}

        <FlatList
          data={filteredEmails}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          refreshing={isLoading}
          onRefresh={loadEmails}
          contentContainerStyle={
            styles.listContent
          }
          ListEmptyComponent={
            isLoading && emails.length === 0 ? (
              <EmailLoadingState />
            ) : (
              <EmptyState
                filter={filter}
                searchQuery={searchQuery}
              />
            )
          }
          renderItem={({ item }) => (
            <EmailCard
              email={item}
              onPress={() => {
                router.push(
                  `/(drawer)/email/${item.id}`
                );
              }}
              onStar={() =>
                toggleStar(item.id)
              }
              onImportant={() =>
                toggleImportant(item.id)
              }
              onRead={() =>
                markAsRead(
                  item.id,
                  !item.isRead
                )
              }
              onDelete={async () => {
                await deleteEmail(item.id);
              }}
            />
          )}
        />

        {/* EMAIL ACCOUNT PICKER */}

        <EmailAccountPicker
          visible={accountPickerVisible}
          accounts={accounts}
          selectedAccount={selectedAccount}
          reconnectRequired={
            reconnectRequired
          }
          reconnectingAccountId={
            reconnectingAccountId
          }
          onSelect={handleSelectAccount}
          onReconnect={handleReconnect}
          onAddAccount={() => {
            setAccountPickerVisible(false);
            setProviderPickerVisible(true);
          }}
          onClose={() =>
            setAccountPickerVisible(false)
          }
        />

        {/* EMAIL PROVIDER PICKER */}

        <EmailProviderPicker
          visible={providerPickerVisible}
          onSelect={handleSelectProvider}
          onClose={() =>
            setProviderPickerVisible(false)
          }
        />
      </View>
    </Screen>
  );
}

/*
 * ====================================================
 * EMAIL LOADING STATE
 * ====================================================
 */

function EmailLoadingState() {
  return (
    <View style={styles.emailLoadingContainer}>
      <ActivityIndicator
        size="small"
        color={Colors.primary}
      />

      <Text style={styles.emailLoadingText}>
        Loading your emails...
      </Text>
    </View>
  );
}

/*
 * ====================================================
 * FILTER BUTTON
 * ====================================================
 */

interface FilterButtonProps {
  label: string;
  count?: number;
  active: boolean;
  icon?: React.ReactNode;
  onPress: () => void;
}

function FilterButton({
  label,
  count,
  active,
  icon,
  onPress,
}: FilterButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.filterButton,
        active && styles.activeFilter,
        pressed && styles.filterPressed,
      ]}
    >
      {icon}

      <Text
        style={[
          styles.filterText,
          active && styles.activeFilterText,
        ]}
      >
        {label}
      </Text>

      {count !== undefined &&
        count > 0 && (
          <View
            style={[
              styles.countBadge,
              active &&
                styles.activeCountBadge,
            ]}
          >
            <Text
              style={[
                styles.countText,
                active &&
                  styles.activeCountText,
              ]}
            >
              {count}
            </Text>
          </View>
        )}
    </Pressable>
  );
}

/*
 * ====================================================
 * EMPTY STATE
 * ====================================================
 */

function EmptyState({
  filter,
  searchQuery,
}: {
  filter: EmailFilter;
  searchQuery: string;
}) {
  let title = "No emails yet";

  let subtitle = "Your inbox is empty.";

  let icon = (
    <Mail
      size={32}
      color={Colors.primary}
    />
  );

  if (searchQuery) {
    title = "No emails found";
    subtitle = "Try a different search.";
  } else if (filter === "Unread") {
    title = "No unread emails";
    subtitle = "You're all caught up.";
  } else if (filter === "Starred") {
    title = "No starred emails";
    subtitle =
      "Star important emails to find them here.";

    icon = (
      <Star
        size={32}
        color={Colors.primary}
      />
    );
  } else if (filter === "Important") {
    title = "No important emails";
    subtitle =
      "Important emails will appear here.";

    icon = (
      <AlertCircle
        size={32}
        color={Colors.primary}
      />
    );
  } else if (filter === "Trash") {
    title = "Trash is empty";
    subtitle =
      "Deleted emails will appear here.";

    icon = (
      <Trash2
        size={32}
        color={Colors.primary}
      />
    );
  }

  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        {icon}
      </View>

      <Text style={styles.emptyTitle}>
        {title}
      </Text>

      <Text style={styles.emptySubtitle}>
        {subtitle}
      </Text>
    </View>
  );
}

/*
 * ====================================================
 * STYLES
 * ====================================================
 */

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },

  /*
   * HEADER
   */

  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingTop: 4,
    marginBottom: 22,
  },

  headerTitle: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: "800",
    letterSpacing: -1,
    color: Colors.text,
  },

  headerSubtitle: {
    marginTop: 4,
    fontSize: 18,
    lineHeight: 24,
    color: Colors.textSecondary,
  },

  avatar: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: Colors.white,
    fontSize: 27,
    fontWeight: "800",
  },

  /*
   * CONNECT GMAIL CARD
   */

  connectCard: {
    minHeight: 128,
    borderRadius: 24,
    backgroundColor: "#F0EEFF",
    borderWidth: 1,
    borderColor: "#DDD8FF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 18,
  },

  connectIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  connectContent: {
    flex: 1,
    marginLeft: 16,
    marginRight: 10,
  },

  connectCardTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
  },

  connectCardSubtitle: {
    marginTop: 5,
    fontSize: 15,
    lineHeight: 21,
    color: Colors.textSecondary,
  },

  connectArrow: {
    fontSize: 34,
    fontWeight: "400",
    color: Colors.primary,
  },

  /*
   * SEARCH
   */

  searchBox: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F0F8",
    borderRadius: 22,
    paddingHorizontal: 22,
    marginBottom: 18,
  },

  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 19,
    color: Colors.text,
    paddingVertical: 0,
  },

  /*
   * MAILBOX
   */

  mailboxSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  mailboxPressed: {
    opacity: 0.55,
  },

  mailboxInfo: {
    flex: 1,
    minWidth: 0,
  },

  mailboxTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700",
    color: Colors.text,
  },

  mailboxAccount: {
    marginTop: 1,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textSecondary,
  },

  /*
   * FILTERS
   */

  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 7,
  },

  filterButton: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "#EEEEFA",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
  },

  activeFilter: {
    backgroundColor: Colors.primary,
  },

  filterPressed: {
    opacity: 0.5,
  },

  filterText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
  },

  activeFilterText: {
    color: Colors.white,
  },

  countBadge: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.border,
  },

  activeCountBadge: {
    backgroundColor: Colors.white,
  },

  countText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textSecondary,
  },

  activeCountText: {
    color: Colors.primary,
  },

  /*
   * PRIORITY INBOX
   */

  priorityHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  priorityTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
  },

  refreshText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
  },

  /*
   * GMAIL EMPTY STATE
   */

  gmailEmpty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
    paddingBottom: 80,
  },

  gmailEmptyIcon: {
    width: 92,
    height: 92,
    borderRadius: 28,
    backgroundColor: "#EEEEFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },

  gmailEmptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
    textAlign: "center",
  },

  gmailEmptySubtitle: {
    marginTop: 8,
    fontSize: 17,
    lineHeight: 23,
    color: Colors.textSecondary,
    textAlign: "center",
    maxWidth: 340,
  },

  gmailButton: {
    marginTop: 26,
    minWidth: 220,
    height: 56,
    paddingHorizontal: 24,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },

  gmailButtonText: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: "800",
  },

  /*
   * EMAIL LIST
   */

  listContent: {
    paddingTop: 0,
    paddingBottom: 120,
  },

  /*
   * LOADING
   */

  emailLoadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
    paddingHorizontal: 30,
  },

  emailLoadingText: {
    marginTop: Spacing.md,
    fontSize: Typography.body,
    color: Colors.textSecondary,
  },

  /*
   * EMPTY STATE
   */

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
    paddingHorizontal: 30,
  },

  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  emptyTitle: {
    marginTop: 18,
    fontSize: 21,
    fontWeight: "700",
    color: Colors.text,
  },

  emptySubtitle: {
    marginTop: 7,
    textAlign: "center",
    fontSize: Typography.body,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
});
