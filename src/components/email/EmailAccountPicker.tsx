import React from "react";

import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  AlertCircle,
  Check,
  ChevronRight,
  Mail,
  Plus,
  X,
} from "lucide-react-native";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

import { EmailAccount } from "@/types/emailAccount";

interface Props {
  visible: boolean;

  accounts: EmailAccount[];

  selectedAccount:
    | EmailAccount
    | null;

  reconnectRequired: Record<
    string,
    boolean
  >;

  reconnectingAccountId:
    | string
    | null;

  onSelect: (
    account: EmailAccount
  ) => void;

  onReconnect: (
    account: EmailAccount
  ) => void;

  onAddAccount: () => void;

  onClose: () => void;
}

/*
 * ====================================================
 * PROVIDER NAME
 * ====================================================
 */

function getProviderName(
  provider: EmailAccount["provider"]
) {
  switch (provider) {
    case "gmail":
      return "Gmail";

    case "outlook":
      return "Outlook";

    case "yahoo":
      return "Yahoo Mail";

    case "imap":
      return "Other Email";

    default:
      return "Email";
  }
}

/*
 * ====================================================
 * EMAIL ACCOUNT PICKER
 * ====================================================
 */

export default function EmailAccountPicker({
  visible,
  accounts,
  selectedAccount,
  reconnectRequired,
  reconnectingAccountId,
  onSelect,
  onReconnect,
  onAddAccount,
  onClose,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>

        {/* ==========================================
            BACKDROP
        ========================================== */}

        <Pressable
          style={styles.backdrop}
          onPress={onClose}
        />

        {/* ==========================================
            BOTTOM SHEET
        ========================================== */}

        <View style={styles.sheet}>

          {/* ========================================
              DRAG HANDLE
          ======================================== */}

          <View
            style={styles.dragHandle}
          />

          {/* ========================================
              HEADER
          ======================================== */}

          <View
            style={styles.header}
          >
            <View
              style={
                styles.headerTextContainer
              }
            >
              <Text
                style={styles.title}
              >
                Mailboxes
              </Text>

              <Text
                style={styles.subtitle}
              >
                Choose an email account
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              style={
                styles.closeButton
              }
              hitSlop={8}
            >
              <X
                size={19}
                strokeWidth={2.2}
                color={
                  Colors.textSecondary
                }
              />
            </Pressable>
          </View>

          {/* ========================================
              ACCOUNTS
          ======================================== */}

          <View
            style={styles.accounts}
          >
            {accounts.length > 0 ? (
              accounts.map(
                (account) => {
                  const selected =
                    selectedAccount?.id ===
                    account.id;

                  const needsReconnect =
                    reconnectRequired[
                      account.id
                    ] === true;

                  const isReconnecting =
                    reconnectingAccountId ===
                    account.id;

                  return (
                    <View
                      key={
                        account.id
                      }
                      style={[
                        styles.accountRow,

                        selected &&
                          !needsReconnect &&
                          styles.selectedAccount,

                        needsReconnect &&
                          styles.reconnectAccount,

                        isReconnecting &&
                          styles.reconnectingAccount,
                      ]}
                    >

                      {/* ==================================
                          ACCOUNT SELECT AREA
                      ================================== */}

                      <Pressable
                        disabled={
                          needsReconnect ||
                          isReconnecting
                        }
                        onPress={() => {
                          onSelect(
                            account
                          );

                          onClose();
                        }}
                        style={({
                          pressed,
                        }) => [
                          styles.accountMain,

                          pressed &&
                            styles.pressed,
                        ]}
                      >

                        {/* ==============================
                            ACCOUNT ICON
                        ============================== */}

                        <View
                          style={[
                            styles.accountIcon,

                            selected &&
                              !needsReconnect &&
                              styles.selectedAccountIcon,

                            needsReconnect &&
                              styles.reconnectAccountIcon,
                          ]}
                        >
                          {needsReconnect ? (
                            <AlertCircle
                              size={21}
                              strokeWidth={2.2}
                              color={
                                Colors.primary
                              }
                            />
                          ) : (
                            <Mail
                              size={21}
                              strokeWidth={2}
                              color={
                                selected
                                  ? Colors.white
                                  : Colors.primary
                              }
                            />
                          )}
                        </View>

                        {/* ==============================
                            ACCOUNT INFORMATION
                        ============================== */}

                        <View
                          style={
                            styles.accountInfo
                          }
                        >
                          <View
                            style={
                              styles.providerRow
                            }
                          >
                            <Text
                              style={[
                                styles.provider,

                                selected &&
                                  !needsReconnect &&
                                  styles.selectedText,
                              ]}
                            >
                              {getProviderName(
                                account.provider
                              )}
                            </Text>

                            {selected &&
                              !needsReconnect && (
                                <View
                                  style={
                                    styles.currentBadge
                                  }
                                >
                                  <Text
                                    style={
                                      styles.currentBadgeText
                                    }
                                  >
                                    Current
                                  </Text>
                                </View>
                              )}
                          </View>

                          <Text
                            style={
                              styles.email
                            }
                            numberOfLines={
                              1
                            }
                          >
                            {
                              account.email
                            }
                          </Text>

                          {/* ============================
                              RECONNECT MESSAGE
                          ============================ */}

                          {needsReconnect && (
                            <View
                              style={
                                styles.reconnectMessage
                              }
                            >
                              <AlertCircle
                                size={13}
                                strokeWidth={2.2}
                                color={
                                  Colors.primary
                                }
                              />

                              <Text
                                style={
                                  styles.reconnectText
                                }
                              >
                                Gmail connection expired
                              </Text>
                            </View>
                          )}
                        </View>

                        {/* ==============================
                            NORMAL ACCOUNT ARROW/CHECK
                        ============================== */}

                        {!needsReconnect &&
                          (selected ? (
                            <View
                              style={
                                styles.checkContainer
                              }
                            >
                              <Check
                                size={17}
                                strokeWidth={
                                  3
                                }
                                color={
                                  Colors.white
                                }
                              />
                            </View>
                          ) : (
                            <ChevronRight
                              size={19}
                              strokeWidth={
                                2
                              }
                              color={
                                Colors.textSecondary
                              }
                            />
                          ))}
                      </Pressable>

                      {/* ==================================
                          RECONNECT BUTTON
                      ================================== */}

                      {needsReconnect && (
                        <Pressable
                          disabled={
                            isReconnecting
                          }
                          onPress={() =>
                            onReconnect(
                              account
                            )
                          }
                          style={({
                            pressed,
                          }) => [
                            styles.reconnectButton,

                            isReconnecting &&
                              styles.reconnectButtonDisabled,

                            pressed &&
                              !isReconnecting &&
                              styles.reconnectButtonPressed,
                          ]}
                        >
                          <Text
                            style={
                              styles.reconnectButtonText
                            }
                          >
                            {isReconnecting
                              ? "Connecting..."
                              : "Reconnect"}
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  );
                }
              )
            ) : (
              /* ========================================
                 EMPTY ACCOUNTS
              ======================================== */

              <View
                style={
                  styles.emptyAccounts
                }
              >
                <View
                  style={
                    styles.emptyIcon
                  }
                >
                  <Mail
                    size={25}
                    strokeWidth={2}
                    color={
                      Colors.textSecondary
                    }
                  />
                </View>

                <Text
                  style={
                    styles.emptyTitle
                  }
                >
                  No accounts connected
                </Text>

                <Text
                  style={
                    styles.emptySubtitle
                  }
                >
                  Add an email account
                  to get started.
                </Text>
              </View>
            )}
          </View>

          {/* ========================================
              DIVIDER
          ======================================== */}

          <View
            style={styles.divider}
          />

          {/* ========================================
              ADD ACCOUNT
          ======================================== */}

          <Pressable
            onPress={() => {
              onClose();

              onAddAccount();
            }}
            style={({
              pressed,
            }) => [
              styles.addAccount,

              pressed &&
                styles.pressed,
            ]}
          >
            <View
              style={
                styles.addIcon
              }
            >
              <Plus
                size={21}
                strokeWidth={2.5}
                color={
                  Colors.primary
                }
              />
            </View>

            <View
              style={
                styles.addInfo
              }
            >
              <Text
                style={
                  styles.addAccountText
                }
              >
                Add Account
              </Text>

              <Text
                style={
                  styles.addAccountSubtitle
                }
              >
                Connect another mailbox
              </Text>
            </View>

            <ChevronRight
              size={19}
              strokeWidth={2}
              color={
                Colors.textSecondary
              }
            />
          </Pressable>

          {/* ========================================
              BOTTOM SAFE SPACE
          ======================================== */}

          <View
            style={
              styles.bottomSpace
            }
          />
        </View>
      </View>
    </Modal>
  );
}

/*
 * ====================================================
 * STYLES
 * ====================================================
 */

const styles =
  StyleSheet.create({

    /*
     * ================================================
     * OVERLAY
     * ================================================
     */

    overlay: {
      flex: 1,

      justifyContent:
        "flex-end",
    },

    backdrop: {
      ...StyleSheet.absoluteFillObject,

      backgroundColor:
        "rgba(0,0,0,0.38)",
    },

    /*
     * ================================================
     * SHEET
     * ================================================
     */

    sheet: {
      backgroundColor:
        Colors.background,

      borderTopLeftRadius: 30,

      borderTopRightRadius: 30,

      paddingHorizontal:
        Spacing.lg,

      paddingTop: 10,

      paddingBottom: 0,

      maxHeight: "78%",
    },

    /*
     * ================================================
     * DRAG HANDLE
     * ================================================
     */

    dragHandle: {
      alignSelf: "center",

      width: 42,

      height: 5,

      borderRadius: 3,

      backgroundColor:
        Colors.textSecondary,

      opacity: 0.35,

      marginBottom:
        Spacing.lg,
    },

    /*
     * ================================================
     * HEADER
     * ================================================
     */

    header: {
      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      marginBottom:
        Spacing.lg,
    },

    headerTextContainer: {
      flex: 1,
    },

    title: {
      fontSize: 24,

      lineHeight: 30,

      fontWeight: "700",

      letterSpacing: -0.5,

      color:
        Colors.text,
    },

    subtitle: {
      marginTop: 3,

      fontSize:
        Typography.small,

      color:
        Colors.textSecondary,
    },

    closeButton: {
      width: 38,

      height: 38,

      borderRadius: 19,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Colors.surface,

      borderWidth: 1,

      borderColor:
        Colors.border,
    },

    /*
     * ================================================
     * ACCOUNTS
     * ================================================
     */

    accounts: {
      gap: 8,
    },

    /*
     * ================================================
     * ACCOUNT ROW
     * ================================================
     */

    accountRow: {
      flexDirection:
        "row",

      alignItems:
        "center",

      minHeight: 70,

      paddingHorizontal:
        Spacing.md,

      paddingVertical: 10,

      borderRadius:
        Radius.lg,

      backgroundColor:
        Colors.surface,

      borderWidth: 1,

      borderColor:
        Colors.border,
    },

    selectedAccount: {
      backgroundColor:
        Colors.primary + "0D",

      borderColor:
        Colors.primary + "55",
    },

    reconnectAccount: {
      backgroundColor:
        Colors.surface,

      borderColor:
        Colors.primary + "45",
    },

    reconnectingAccount: {
      opacity: 0.9,
    },

    /*
     * ================================================
     * ACCOUNT MAIN
     * ================================================
     */

    accountMain: {
      flex: 1,

      flexDirection:
        "row",

      alignItems:
        "center",

      minWidth: 0,
    },

    pressed: {
      opacity: 0.72,

      transform: [
        {
          scale: 0.99,
        },
      ],
    },

    /*
     * ================================================
     * ACCOUNT ICON
     * ================================================
     */

    accountIcon: {
      width: 46,

      height: 46,

      borderRadius: 23,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Colors.background,

      borderWidth: 1,

      borderColor:
        Colors.border,

      marginRight:
        Spacing.md,
    },

    selectedAccountIcon: {
      backgroundColor:
        Colors.primary,

      borderColor:
        Colors.primary,
    },

    reconnectAccountIcon: {
      backgroundColor:
        Colors.primary + "12",

      borderColor:
        Colors.primary + "35",
    },

    /*
     * ================================================
     * ACCOUNT INFORMATION
     * ================================================
     */

    accountInfo: {
      flex: 1,

      minWidth: 0,
    },

    providerRow: {
      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 7,
    },

    provider: {
      fontSize:
        Typography.body,

      fontWeight:
        "700",

      color:
        Colors.text,
    },

    selectedText: {
      color:
        Colors.primary,
    },

    email: {
      marginTop: 3,

      fontSize:
        Typography.small,

      color:
        Colors.textSecondary,
    },

    /*
     * ================================================
     * CURRENT BADGE
     * ================================================
     */

    currentBadge: {
      paddingHorizontal: 7,

      paddingVertical: 2,

      borderRadius:
        Radius.full,

      backgroundColor:
        Colors.primary + "12",
    },

    currentBadgeText: {
      fontSize: 10,

      fontWeight: "700",

      color:
        Colors.primary,
    },

    /*
     * ================================================
     * RECONNECT MESSAGE
     * ================================================
     */

    reconnectMessage: {
      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 4,

      marginTop: 5,
    },

    reconnectText: {
      fontSize: 11,

      fontWeight: "600",

      color:
        Colors.textSecondary,
    },

    /*
     * ================================================
     * RECONNECT BUTTON
     * ================================================
     */

    reconnectButton: {
      minHeight: 34,

      paddingHorizontal: 11,

      borderRadius:
        Radius.full,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Colors.primary,

      marginLeft:
        Spacing.sm,
    },

    reconnectButtonPressed: {
      opacity: 0.75,
    },

    reconnectButtonDisabled: {
      opacity: 0.6,
    },

    reconnectButtonText: {
      fontSize: 12,

      fontWeight: "700",

      color:
        Colors.white,
    },

    /*
     * ================================================
     * CHECK
     * ================================================
     */

    checkContainer: {
      width: 28,

      height: 28,

      borderRadius: 14,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Colors.primary,

      marginLeft:
        Spacing.sm,
    },

    /*
     * ================================================
     * DIVIDER
     * ================================================
     */

    divider: {
      height: 1,

      backgroundColor:
        Colors.border,

      marginVertical:
        Spacing.lg,
    },

    /*
     * ================================================
     * ADD ACCOUNT
     * ================================================
     */

    addAccount: {
      flexDirection:
        "row",

      alignItems:
        "center",

      minHeight: 70,

      paddingHorizontal:
        Spacing.md,

      paddingVertical: 10,

      borderRadius:
        Radius.lg,

      backgroundColor:
        Colors.surface,

      borderWidth: 1,

      borderColor:
        Colors.border,
    },

    addIcon: {
      width: 46,

      height: 46,

      borderRadius: 23,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Colors.primary + "12",

      marginRight:
        Spacing.md,
    },

    addInfo: {
      flex: 1,
    },

    addAccountText: {
      fontSize:
        Typography.body,

      fontWeight:
        "700",

      color:
        Colors.primary,
    },

    addAccountSubtitle: {
      marginTop: 3,

      fontSize:
        Typography.small,

      color:
        Colors.textSecondary,
    },

    /*
     * ================================================
     * EMPTY
     * ================================================
     */

    emptyAccounts: {
      alignItems:
        "center",

      justifyContent:
        "center",

      paddingVertical:
        Spacing.xl,

      borderRadius:
        Radius.lg,

      backgroundColor:
        Colors.surface,

      borderWidth: 1,

      borderColor:
        Colors.border,
    },

    emptyIcon: {
      width: 52,

      height: 52,

      borderRadius: 26,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Colors.background,

      borderWidth: 1,

      borderColor:
        Colors.border,
    },

    emptyTitle: {
      marginTop:
        Spacing.sm,

      fontSize:
        Typography.body,

      fontWeight:
        "700",

      color:
        Colors.text,
    },

    emptySubtitle: {
      marginTop: 4,

      fontSize:
        Typography.small,

      color:
        Colors.textSecondary,

      textAlign:
        "center",
    },

    /*
     * ================================================
     * BOTTOM SPACE
     * ================================================
     */

    bottomSpace: {
      height: 24,
    },
  });