import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  AlertCircle,
  ArrowLeft,
  Mail,
  MailOpen,
  MoreHorizontal,
  Reply,
  Forward,
  Trash2,
  Star,
  Sparkles,
  CheckCircle2,
} from "lucide-react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import RenderHtml from "react-native-render-html";

import {
  useWindowDimensions,
} from "react-native";

import { Screen } from "@/components";

import {
  getEmail,
} from "@/services/supabase/email";

import {
  analyzeEmailWithAI,
  EmailAIResult,
} from "@/services/ai/chat";

import { useEmail } from "@/hooks/useEmail";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

import { Email } from "@/types/email";

/*
 * ====================================================
 * EMAIL DETAIL SCREEN
 * ====================================================
 */

export default function EmailDetailScreen() {
  const router = useRouter();

  const params =
    useLocalSearchParams<{
      id: string;
    }>();

  const emailId = params.id;

  const { width } =
    useWindowDimensions();

  /*
   * ==================================================
   * EMAIL STORE
   * ==================================================
   */

  const {
    markAsRead: markEmailAsRead,
    toggleStar,
    toggleImportant,
    deleteEmail,
  } = useEmail();

  /*
   * ==================================================
   * LOCAL STATE
   * ==================================================
   */

  const [
    email,
    setEmail,
  ] = useState<Email | null>(null);

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null
  );

  const [
    menuVisible,
    setMenuVisible,
  ] = useState(false);

  const [
    isDeleting,
    setIsDeleting,
  ] = useState(false);

  /*
   * ==================================================
   * AI STATE
   * ==================================================
   */

  const [
    aiResult,
    setAIResult,
  ] = useState<EmailAIResult | null>(
    null
  );

  const [
    isAIAnalyzing,
    setIsAIAnalyzing,
  ] = useState(false);

  /*
   * ==================================================
   * LOAD EMAIL
   * ==================================================
   */

  const loadEmail =
    useCallback(async () => {
      if (!emailId) {
        setError(
          "Email ID is missing."
        );

        setIsLoading(false);

        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        console.log(
          "Loading email:",
          emailId
        );

        const data =
          await getEmail(
            emailId
          );

        if (!data) {
          setError(
            "This email could not be found."
          );

          return;
        }

        setEmail(data);

        console.log(
          "Email loaded:",
          data.subject
        );
      } catch (err) {
        console.error(
          "Failed to load email:",
          err
        );

        setError(
          "Unable to load this email."
        );
      } finally {
        setIsLoading(false);
      }
    }, [emailId]);

  /*
   * ==================================================
   * AI EMAIL ANALYSIS
   * ==================================================
   */

  const analyzeEmail =
    useCallback(
      async (
        loadedEmail: Email
      ) => {
        if (!loadedEmail) {
          return;
        }

        try {
          setIsAIAnalyzing(true);

          console.log(
            "Analyzing email with AI:",
            loadedEmail.subject
          );

          const result =
            await analyzeEmailWithAI({
              senderName:
                loadedEmail.senderName,

              senderEmail:
                loadedEmail.senderEmail,

              subject:
                loadedEmail.subject,

              body:
                loadedEmail.body ||
                loadedEmail.htmlBody ||
                "",
            });

          setAIResult(result);

          console.log(
            "Email AI analysis completed:",
            result
          );
        } catch (error) {
          console.error(
            "Failed to analyze email with AI:",
            error
          );

          setAIResult(null);
        } finally {
          setIsAIAnalyzing(false);
        }
      },
      []
    );

  /*
   * ==================================================
   * MARK AS READ
   * ==================================================
   */

  const markAsRead =
    useCallback(
      async (
        loadedEmail: Email
      ) => {
        if (
          loadedEmail.isRead
        ) {
          return;
        }

        try {
          await markEmailAsRead(
            loadedEmail.id,
            true
          );

          setEmail(
            (current) =>
              current
                ? {
                    ...current,
                    isRead: true,
                  }
                : current
          );

          console.log(
            "Email marked as read."
          );
        } catch (error) {
          console.error(
            "Failed to mark email as read:",
            error
          );
        }
      },
      [markEmailAsRead]
    );

  /*
   * ==================================================
   * INITIAL LOAD
   * ==================================================
   */

  useEffect(() => {
    loadEmail();
  }, [loadEmail]);

  /*
   * ==================================================
   * ANALYZE AFTER EMAIL LOADS
   * ==================================================
   */

  useEffect(() => {
    if (!email) {
      return;
    }

    analyzeEmail(email);
  }, [
    email,
    analyzeEmail,
  ]);

  /*
   * ==================================================
   * AUTOMATICALLY MARK UNREAD AS READ
   * ==================================================
   */

  useEffect(() => {
    if (
      email &&
      !email.isRead
    ) {
      markAsRead(email);
    }
  }, [
    email,
    markAsRead,
  ]);

  /*
   * ==================================================
   * BACK
   * ==================================================
   */

  const handleBack =
    useCallback(() => {
      router.back();
    }, [router]);

  /*
   * ==================================================
   * STAR
   * ==================================================
   */

  const handleStar =
    useCallback(async () => {
      if (!email) {
        return;
      }

      const previousValue =
        email.isStarred;

      try {
        await toggleStar(
          email.id
        );

        setEmail(
          (current) =>
            current
              ? {
                  ...current,
                  isStarred:
                    !previousValue,
                }
              : current
        );
      } catch (error) {
        console.error(
          "Failed to update star:",
          error
        );
      }
    }, [
      email,
      toggleStar,
    ]);

  /*
   * ==================================================
   * IMPORTANT
   * ==================================================
   */

  const handleImportant =
    useCallback(async () => {
      if (!email) {
        return;
      }

      const previousValue =
        email.isImportant;

      try {
        await toggleImportant(
          email.id
        );

        setEmail(
          (current) =>
            current
              ? {
                  ...current,
                  isImportant:
                    !previousValue,
                }
              : current
        );
      } catch (error) {
        console.error(
          "Failed to update important status:",
          error
        );
      }
    }, [
      email,
      toggleImportant,
    ]);

  /*
   * ==================================================
   * MARK UNREAD
   * ==================================================
   */

  const handleMarkUnread =
    useCallback(async () => {
      if (!email) {
        return;
      }

      setMenuVisible(false);

      try {
        await markEmailAsRead(
          email.id,
          false
        );

        setEmail(
          (current) =>
            current
              ? {
                  ...current,
                  isRead: false,
                }
              : current
        );

        console.log(
          "Email marked as unread."
        );

        router.back();
      } catch (error) {
        console.error(
          "Failed to mark email unread:",
          error
        );
      }
    }, [
      email,
      markEmailAsRead,
      router,
    ]);

  /*
   * ==================================================
   * DELETE EMAIL
   * ==================================================
   */

  const handleDelete =
    useCallback(() => {
      if (
        !email ||
        isDeleting
      ) {
        return;
      }

      setMenuVisible(false);

      Alert.alert(
        "Delete email?",
        "This email will be moved to Trash in Gmail.",
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Delete",
            style: "destructive",
            onPress:
              async () => {
                try {
                  setIsDeleting(
                    true
                  );

                  console.log(
                    "Deleting email:",
                    email.id
                  );

                  await deleteEmail(
                    email.id
                  );

                  console.log(
                    "Email deleted successfully."
                  );

                  router.back();
                } catch (error) {
                  console.error(
                    "Failed to delete email:",
                    error
                  );

                  Alert.alert(
                    "Unable to delete",
                    "The email could not be deleted. Please try again."
                  );
                } finally {
                  setIsDeleting(
                    false
                  );
                }
              },
          },
        ]
      );
    }, [
      email,
      isDeleting,
      deleteEmail,
      router,
    ]);

  /*
   * ==================================================
   * REPLY
   * ==================================================
   */

  const handleReply =
    useCallback(() => {
      if (!email) {
        return;
      }

      setMenuVisible(false);

      if (
        aiResult?.suggestedReply
      ) {
        Alert.alert(
          "Suggested reply",
          aiResult.suggestedReply,
          [
            {
              text: "Close",
              style: "cancel",
            },
            {
              text: "Reply",
              onPress: () => {
                /*
                 * Reply composer will
                 * use this suggestion later.
                 */
                console.log(
                  "Suggested reply:",
                  aiResult.suggestedReply
                );
              },
            },
          ]
        );

        return;
      }

      Alert.alert(
        "Reply",
        "Reply composer will be added next."
      );
    }, [
      email,
      aiResult,
    ]);

  /*
   * ==================================================
   * FORWARD
   * ==================================================
   */

  const handleForward =
    useCallback(() => {
      if (!email) {
        return;
      }

      setMenuVisible(false);

      Alert.alert(
        "Forward",
        "Forward composer will be added next."
      );
    }, [email]);

  /*
   * ==================================================
   * HTML CONTENT
   * ==================================================
   */

  const htmlSource =
    useMemo(() => {
      if (
        !email?.htmlBody
      ) {
        return null;
      }

      return {
        html: email.htmlBody,
      };
    }, [
      email?.htmlBody,
    ]);

  const contentWidth =
    Math.max(
      width - 32,
      280
    );

  /*
   * ==================================================
   * LOADING
   * ==================================================
   */

  if (isLoading) {
    return (
      <Screen>
        <View
          style={
            styles.loadingContainer
          }
        >
          <ActivityIndicator
            size="large"
            color={
              Colors.primary
            }
          />

          <Text
            style={
              styles.loadingText
            }
          >
            Loading email...
          </Text>
        </View>
      </Screen>
    );
  }

  /*
   * ==================================================
   * ERROR
   * ==================================================
   */

  if (
    error ||
    !email
  ) {
    return (
      <Screen>
        <View
          style={
            styles.header
          }
        >
          <Pressable
            onPress={
              handleBack
            }
            style={
              styles.backButton
            }
          >
            <ArrowLeft
              size={22}
              color={
                Colors.text
              }
            />
          </Pressable>

          <Text
            style={
              styles.headerTitle
            }
          >
            Email
          </Text>

          <View
            style={
              styles.headerSpacer
            }
          />
        </View>

        <View
          style={
            styles.errorContainer
          }
        >
          <View
            style={
              styles.errorIcon
            }
          >
            <Mail
              size={32}
              color={
                Colors.primary
              }
            />
          </View>

          <Text
            style={
              styles.errorTitle
            }
          >
            Unable to load email
          </Text>

          <Text
            style={
              styles.errorMessage
            }
          >
            {error ??
              "Something went wrong."}
          </Text>

          <Pressable
            style={
              styles.retryButton
            }
            onPress={
              loadEmail
            }
          >
            <Text
              style={
                styles.retryButtonText
              }
            >
              Try Again
            </Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  /*
   * ==================================================
   * DATE
   * ==================================================
   */

  const formattedDate =
    new Date(
      email.receivedAt
    ).toLocaleString(
      undefined,
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );

  /*
   * ==================================================
   * SENDER INITIAL
   * ==================================================
   */

  const senderInitial =
    (
      email.senderName ||
      email.senderEmail ||
      "?"
    )
      .trim()
      .charAt(0)
      .toUpperCase();

  /*
   * ==================================================
   * RENDER
   * ==================================================
   */

  return (
    <Screen>
      <View
        style={
          styles.header
        }
      >
        <Pressable
          onPress={
            handleBack
          }
          style={
            styles.backButton
          }
        >
          <ArrowLeft
            size={22}
            color={
              Colors.text
            }
          />
        </Pressable>

        <Text
          style={
            styles.headerTitle
          }
          numberOfLines={1}
        >
          Email
        </Text>

        <Pressable
          onPress={() =>
            setMenuVisible(
              (value) =>
                !value
            )
          }
          style={
            styles.moreButton
          }
        >
          <MoreHorizontal
            size={22}
            color={
              Colors.text
            }
          />
        </Pressable>
      </View>

      {menuVisible && (
        <View
          style={
            styles.menu
          }
        >
          <Pressable
            style={
              styles.menuItem
            }
            onPress={
              handleReply
            }
          >
            <Reply
              size={19}
              color={
                Colors.text
              }
            />

            <Text
              style={
                styles.menuText
              }
            >
              Reply
            </Text>
          </Pressable>

          <Pressable
            style={
              styles.menuItem
            }
            onPress={
              handleForward
            }
          >
            <Forward
              size={19}
              color={
                Colors.text
              }
            />

            <Text
              style={
                styles.menuText
              }
            >
              Forward
            </Text>
          </Pressable>

          <Pressable
            style={
              styles.menuItem
            }
            onPress={
              handleMarkUnread
            }
          >
            <Mail
              size={19}
              color={
                Colors.text
              }
            />

            <Text
              style={
                styles.menuText
              }
            >
              Mark as unread
            </Text>
          </Pressable>

          <View
            style={
              styles.menuDivider
            }
          />

          <Pressable
            style={
              styles.menuItem
            }
            onPress={
              handleDelete
            }
          >
            <Trash2
              size={19}
              color="#DC2626"
            />

            <Text
              style={
                styles.deleteMenuText
              }
            >
              Delete
            </Text>
          </Pressable>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={
          false
        }
        contentContainerStyle={
          styles.content
        }
      >
        <View
          style={
            styles.emailCard
          }
        >
          <Text
            style={
              styles.subject
            }
          >
            {email.subject}
          </Text>

          <View
            style={
              styles.senderRow
            }
          >
            <View
              style={
                styles.avatar
              }
            >
              <Text
                style={
                  styles.avatarText
                }
              >
                {senderInitial}
              </Text>
            </View>

            <View
              style={
                styles.senderInfo
              }
            >
              <View
                style={
                  styles.senderNameRow
                }
              >
                <Text
                  style={
                    styles.senderName
                  }
                  numberOfLines={1}
                >
                  {email.senderName ||
                    email.senderEmail}
                </Text>

                {email.isRead && (
                  <MailOpen
                    size={16}
                    color={
                      Colors.textSecondary
                    }
                  />
                )}
              </View>

              <Text
                style={
                  styles.senderEmail
                }
                numberOfLines={1}
              >
                {email.senderEmail}
              </Text>

              <Text
                style={
                  styles.toMe
                }
              >
                to me
              </Text>
            </View>

            <Text
              style={
                styles.date
              }
            >
              {formattedDate}
            </Text>
          </View>

          {(email.isStarred ||
            email.isImportant) && (
            <View
              style={
                styles.badges
              }
            >
              {email.isStarred && (
                <View
                  style={
                    styles.badge
                  }
                >
                  <Star
                    size={13}
                    color={
                      Colors.primary
                    }
                    fill={
                      Colors.primary
                    }
                  />

                  <Text
                    style={
                      styles.badgeText
                    }
                  >
                    Starred
                  </Text>
                </View>
              )}

              {email.isImportant && (
                <View
                  style={
                    styles.badge
                  }
                >
                  <AlertCircle
                    size={13}
                    color={
                      Colors.primary
                    }
                  />

                  <Text
                    style={
                      styles.badgeText
                    }
                  >
                    Important
                  </Text>
                </View>
              )}
            </View>
          )}

          <View
            style={
              styles.divider
            }
          />

          <View
            style={
              styles.bodyContainer
            }
          >
            {htmlSource ? (
              <RenderHtml
                contentWidth={
                  contentWidth
                }
                source={
                  htmlSource
                }
                enableExperimentalMarginCollapsing
                tagsStyles={
                  htmlStyles
                }
                renderersProps={{
                  a: {
                    onPress: (
                      _event,
                      href
                    ) => {
                      if (
                        href
                      ) {
                        Linking.openURL(
                          href
                        );
                      }
                    },
                  },
                }}
              />
            ) : (
              <Text
                style={
                  styles.body
                }
              >
                {email.body ||
                  "No email content."}
              </Text>
            )}
          </View>
        </View>

        {email.images &&
          email.images.length >
            0 && (
            <View
              style={
                styles.attachmentsSection
              }
            >
              <Text
                style={
                  styles.attachmentsTitle
                }
              >
                Images
              </Text>

              <Text
                style={
                  styles.attachmentsDescription
                }
              >
                This email contains{" "}
                {
                  email.images
                    .length
                }{" "}
                image
                {email.images
                  .length ===
                1
                  ? ""
                  : "s"}
                .
              </Text>
            </View>
          )}

        {/* ==================================================
            AI EMAIL INSIGHTS
        ================================================== */}

        <View
          style={
            styles.aiCard
          }
        >
          <View
            style={
              styles.aiHeader
            }
          >
            <View
              style={
                styles.aiIcon
              }
            >
              <Sparkles
                size={20}
                color={
                  Colors.primary
                }
              />
            </View>

            <View
              style={
                styles.aiHeaderText
              }
            >
              <Text
                style={
                  styles.aiTitle
                }
              >
                LifePilot AI
              </Text>

              <Text
                style={
                  styles.aiSubtitle
                }
              >
                Email insights
              </Text>
            </View>
          </View>

          {isAIAnalyzing ? (
            <View
              style={
                styles.aiLoading
              }
            >
              <ActivityIndicator
                size="small"
                color={
                  Colors.primary
                }
              />

              <Text
                style={
                  styles.aiLoadingText
                }
              >
                Analyzing this email...
              </Text>
            </View>
          ) : aiResult ? (
            <View
              style={
                styles.aiContent
              }
            >
              {/* SUMMARY */}

              <View
                style={
                  styles.aiSection
                }
              >
                <Text
                  style={
                    styles.aiSectionTitle
                  }
                >
                  Summary
                </Text>

                <Text
                  style={
                    styles.aiSummary
                  }
                >
                  {aiResult.summary}
                </Text>
              </View>

              {/* PRIORITY + CATEGORY */}

              <View
                style={
                  styles.aiMetaRow
                }
              >
                <View
                  style={
                    styles.aiMetaItem
                  }
                >
                  <Text
                    style={
                      styles.aiMetaLabel
                    }
                  >
                    Priority
                  </Text>

                  <View
                    style={[
                      styles.priorityBadge,
                      getPriorityStyle(
                        aiResult.priority
                      ),
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityText,
                        getPriorityTextStyle(
                          aiResult.priority
                        ),
                      ]}
                    >
                      {capitalize(
                        aiResult.priority
                      )}
                    </Text>
                  </View>
                </View>

                <View
                  style={
                    styles.aiMetaItem
                  }
                >
                  <Text
                    style={
                      styles.aiMetaLabel
                    }
                  >
                    Category
                  </Text>

                  <View
                    style={
                      styles.categoryBadge
                    }
                  >
                    <Text
                      style={
                        styles.categoryText
                      }
                    >
                      {capitalize(
                        aiResult.category
                      )}
                    </Text>
                  </View>
                </View>
              </View>

              {/* REPLY REQUIRED */}

              <View
                style={
                  styles.replyStatus
                }
              >
                <AlertCircle
                  size={17}
                  color={
                    aiResult.requiresReply
                      ? Colors.primary
                      : Colors.textSecondary
                  }
                />

                <Text
                  style={
                    styles.replyStatusText
                  }
                >
                  {aiResult.requiresReply
                    ? "This email may require a reply."
                    : "No reply appears to be required."}
                </Text>
              </View>

              {/* ACTION ITEMS */}

              {aiResult.actionItems &&
                aiResult.actionItems
                  .length > 0 && (
                  <View
                    style={
                      styles.aiSection
                    }
                  >
                    <Text
                      style={
                        styles.aiSectionTitle
                      }
                    >
                      Action items
                    </Text>

                    {aiResult.actionItems.map(
                      (
                        item,
                        index
                      ) => (
                        <View
                          key={`${item}-${index}`}
                          style={
                            styles.actionItem
                          }
                        >
                          <CheckCircle2
                            size={16}
                            color={
                              Colors.primary
                            }
                          />

                          <Text
                            style={
                              styles.actionItemText
                            }
                          >
                            {item}
                          </Text>
                        </View>
                      )
                    )}
                  </View>
                )}

              {/* SUGGESTED REPLY */}

              {aiResult.suggestedReply && (
                <View
                  style={
                    styles.suggestedReply
                  }
                >
                  <View
                    style={
                      styles.suggestedReplyHeader
                    }
                  >
                    <Reply
                      size={17}
                      color={
                        Colors.primary
                      }
                    />

                    <Text
                      style={
                        styles.aiSectionTitle
                      }
                    >
                      Suggested reply
                    </Text>
                  </View>

                  <Text
                    style={
                      styles.suggestedReplyText
                    }
                  >
                    {
                      aiResult.suggestedReply
                    }
                  </Text>

                  <Pressable
                    style={
                      styles.useReplyButton
                    }
                    onPress={() =>
                      Alert.alert(
                        "Suggested reply",
                        aiResult.suggestedReply ??
                          ""
                      )
                    }
                  >
                    <Text
                      style={
                        styles.useReplyButtonText
                      }
                    >
                      Use suggested reply
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
          ) : (
            <View
              style={
                styles.aiUnavailable
              }
            >
              <Text
                style={
                  styles.aiUnavailableText
                }
              >
                AI insights are unavailable for
                this email.
              </Text>

              <Pressable
                style={
                  styles.retryAIButton
                }
                onPress={() =>
                  analyzeEmail(email)
                }
              >
                <Text
                  style={
                    styles.retryAIButtonText
                  }
                >
                  Analyze again
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* EMAIL ACTIONS */}

        <View
          style={
            styles.actions
          }
        >
          <Pressable
            style={[
              styles.actionButton,
              email.isStarred &&
                styles.actionButtonActive,
            ]}
            onPress={
              handleStar
            }
          >
            <Star
              size={19}
              color={
                email.isStarred
                  ? Colors.primary
                  : Colors.text
              }
              fill={
                email.isStarred
                  ? Colors.primary
                  : "transparent"
              }
            />

            <Text
              style={[
                styles.actionText,
                email.isStarred &&
                  styles.actionTextActive,
              ]}
            >
              {email.isStarred
                ? "Starred"
                : "Star"}
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.actionButton,
              email.isImportant &&
                styles.actionButtonActive,
            ]}
            onPress={
              handleImportant
            }
          >
            <AlertCircle
              size={19}
              color={
                email.isImportant
                  ? Colors.primary
                  : Colors.text
              }
            />

            <Text
              style={[
                styles.actionText,
                email.isImportant &&
                  styles.actionTextActive,
              ]}
            >
              Important
            </Text>
          </Pressable>
        </View>

        <View
          style={
            styles.readStatus
          }
        >
          <MailOpen
            size={14}
            color={
              Colors.textSecondary
            }
          />

          <Text
            style={
              styles.readStatusText
            }
          >
            {email.isRead
              ? "Marked as read"
              : "Marked as unread"}
          </Text>
        </View>
      </ScrollView>

      {isDeleting && (
        <View
          style={
            styles.deletingOverlay
          }
        >
          <ActivityIndicator
            size="large"
            color={
              Colors.primary
            }
          />

          <Text
            style={
              styles.deletingText
            }
          >
            Deleting email...
          </Text>
        </View>
      )}
    </Screen>
  );
}

/*
 * ====================================================
 * AI HELPERS
 * ====================================================
 */

function capitalize(
  value: string
) {
  if (!value) {
    return "";
  }

  return (
    value.charAt(0).toUpperCase() +
    value.slice(1)
  );
}

function getPriorityStyle(
  priority: EmailAIResult["priority"]
) {
  switch (priority) {
    case "urgent":
      return {
        backgroundColor: "#FEE2E2",
      };

    case "high":
      return {
        backgroundColor: "#FEF3C7",
      };

    case "medium":
      return {
        backgroundColor: "#EEF2FF",
      };

    case "low":
    default:
      return {
        backgroundColor: "#F3F4F6",
      };
  }
}

function getPriorityTextStyle(
  priority: EmailAIResult["priority"]
) {
  switch (priority) {
    case "urgent":
      return {
        color: "#DC2626",
      };

    case "high":
      return {
        color: "#B45309",
      };

    case "medium":
      return {
        color: Colors.primary,
      };

    case "low":
    default:
      return {
        color: Colors.textSecondary,
      };
  }
}

/*
 * ====================================================
 * HTML STYLES
 * ====================================================
 */

const htmlStyles = {
  body: {
    color:
      Colors.text,
    fontSize: 16,
    lineHeight: 25,
    fontFamily: "System",
  },

  p: {
    marginTop: 0,
    marginBottom: 14,
  },

  div: {
    marginBottom: 4,
  },

  h1: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: "700",
    marginBottom: 14,
    color: Colors.text,
  },

  h2: {
    fontSize: 21,
    lineHeight: 28,
    fontWeight: "700",
    marginBottom: 12,
    color: Colors.text,
  },

  h3: {
    fontSize: 18,
    lineHeight: 25,
    fontWeight: "700",
    marginBottom: 10,
    color: Colors.text,
  },

  a: {
    color: Colors.primary,
    textDecorationLine: "underline",
  },

  img: {
    maxWidth: "100%",
    borderRadius: 8,
  },

  li: {
    marginBottom: 6,
  },

  blockquote: {
    borderLeftWidth: 3,
    borderLeftColor: Colors.border,
    paddingLeft: 12,
    color: Colors.textSecondary,
  },
};

/*
 * ====================================================
 * STYLES
 * ====================================================
 */

const styles =
  StyleSheet.create({
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      minHeight: 52,
      marginBottom: Spacing.sm,
    },

    backButton: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
    },

    headerTitle: {
      flex: 1,
      marginHorizontal: Spacing.md,
      textAlign: "center",
      fontSize: Typography.h3,
      fontWeight: "700",
      color: Colors.text,
    },

    headerSpacer: {
      width: 42,
    },

    moreButton: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
    },

    /*
     * ACTION MENU
     */

    menu: {
      position: "absolute",
      top: 58,
      right: 0,
      zIndex: 100,
      minWidth: 210,
      paddingVertical: 6,
      backgroundColor: Colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: Colors.border,

      shadowColor: "#000",

      shadowOffset: {
        width: 0,
        height: 6,
      },

      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 8,
    },

    menuItem: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: Spacing.md,
      gap: 12,
    },

    menuText: {
      fontSize: Typography.body,
      color: Colors.text,
      fontWeight: "500",
    },

    deleteMenuText: {
      fontSize: Typography.body,
      color: "#DC2626",
      fontWeight: "600",
    },

    menuDivider: {
      height: 1,
      backgroundColor: Colors.border,
      marginVertical: 5,
    },

    /*
     * CONTENT
     */

    content: {
      paddingBottom: 90,
    },

    emailCard: {
      backgroundColor: Colors.surface,
      borderRadius: Radius.xl,
      borderWidth: 1,
      borderColor: Colors.border,
      padding: Spacing.lg,
    },

    subject: {
      fontSize: 24,
      lineHeight: 31,
      fontWeight: "700",
      color: Colors.text,
      marginBottom: Spacing.lg,
    },

    /*
     * SENDER
     */

    senderRow: {
      flexDirection: "row",
      alignItems: "center",
    },

    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: Colors.primary,
    },

    avatarText: {
      fontSize: 19,
      fontWeight: "700",
      color: Colors.white,
    },

    senderInfo: {
      flex: 1,
      marginLeft: Spacing.md,
    },

    senderNameRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },

    senderName: {
      flexShrink: 1,
      fontSize: Typography.body,
      fontWeight: "700",
      color: Colors.text,
    },

    senderEmail: {
      marginTop: 2,
      fontSize: Typography.small,
      color: Colors.textSecondary,
    },

    toMe: {
      marginTop: 2,
      fontSize: Typography.caption,
      color: Colors.textSecondary,
    },

    date: {
      marginLeft: Spacing.sm,
      maxWidth: 95,
      fontSize: Typography.caption,
      color: Colors.textSecondary,
      textAlign: "right",
    },

    /*
     * BADGES
     */

    badges: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginTop: Spacing.lg,
    },

    badge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: Radius.full,
      backgroundColor: Colors.background,
      borderWidth: 1,
      borderColor: Colors.border,
    },

    badgeText: {
      fontSize: Typography.caption,
      fontWeight: "600",
      color: Colors.text,
    },

    divider: {
      height: 1,
      backgroundColor: Colors.border,
      marginVertical: Spacing.xl,
    },

    bodyContainer: {
      width: "100%",
    },

    body: {
      fontSize: 16,
      lineHeight: 26,
      color: Colors.text,
      letterSpacing: 0.1,
    },

    /*
     * ATTACHMENTS
     */

    attachmentsSection: {
      marginTop: Spacing.lg,
      padding: Spacing.lg,
      borderRadius: Radius.lg,
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
    },

    attachmentsTitle: {
      fontSize: Typography.body,
      fontWeight: "700",
      color: Colors.text,
    },

    attachmentsDescription: {
      marginTop: 4,
      fontSize: Typography.small,
      color: Colors.textSecondary,
    },

    /*
     * AI CARD
     */

    aiCard: {
      marginTop: Spacing.lg,
      padding: Spacing.lg,
      borderRadius: Radius.xl,
      backgroundColor: "#F5F3FF",
      borderWidth: 1,
      borderColor: "#DDD8FF",
    },

    aiHeader: {
      flexDirection: "row",
      alignItems: "center",
    },

    aiIcon: {
      width: 42,
      height: 42,
      borderRadius: 14,
      backgroundColor: "#E9E5FF",
      alignItems: "center",
      justifyContent: "center",
    },

    aiHeaderText: {
      marginLeft: Spacing.md,
    },

    aiTitle: {
      fontSize: 18,
      fontWeight: "800",
      color: Colors.text,
    },

    aiSubtitle: {
      marginTop: 2,
      fontSize: Typography.small,
      color: Colors.textSecondary,
    },

    aiLoading: {
      marginTop: Spacing.lg,
      minHeight: 70,
      flexDirection: "row",
      alignItems: "center",
    },

    aiLoadingText: {
      marginLeft: Spacing.sm,
      fontSize: Typography.body,
      color: Colors.textSecondary,
    },

    aiContent: {
      marginTop: Spacing.lg,
    },

    aiSection: {
      marginBottom: Spacing.lg,
    },

    aiSectionTitle: {
      marginBottom: 7,
      fontSize: Typography.small,
      fontWeight: "800",
      color: Colors.text,
    },

    aiSummary: {
      fontSize: 16,
      lineHeight: 24,
      color: Colors.text,
    },

    aiMetaRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: Spacing.lg,
    },

    aiMetaItem: {
      flex: 1,
    },

    aiMetaLabel: {
      marginBottom: 7,
      fontSize: Typography.caption,
      fontWeight: "700",
      color: Colors.textSecondary,
    },

    priorityBadge: {
      alignSelf: "flex-start",
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: Radius.full,
    },

    priorityText: {
      fontSize: Typography.caption,
      fontWeight: "800",
    },

    categoryBadge: {
      alignSelf: "flex-start",
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: Radius.full,
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
    },

    categoryText: {
      fontSize: Typography.caption,
      fontWeight: "700",
      color: Colors.text,
    },

    replyStatus: {
      flexDirection: "row",
      alignItems: "center",
      padding: 12,
      borderRadius: Radius.lg,
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
      marginBottom: Spacing.lg,
    },

    replyStatusText: {
      flex: 1,
      marginLeft: 8,
      fontSize: Typography.small,
      lineHeight: 20,
      color: Colors.text,
      fontWeight: "600",
    },

    actionItem: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginTop: 9,
    },

    actionItemText: {
      flex: 1,
      marginLeft: 8,
      fontSize: Typography.small,
      lineHeight: 20,
      color: Colors.text,
    },

    suggestedReply: {
      padding: Spacing.md,
      borderRadius: Radius.lg,
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
    },

    suggestedReplyHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
    },

    suggestedReplyText: {
      marginTop: 10,
      fontSize: Typography.small,
      lineHeight: 21,
      color: Colors.text,
    },

    useReplyButton: {
      marginTop: 14,
      minHeight: 44,
      paddingHorizontal: 16,
      borderRadius: Radius.lg,
      backgroundColor: Colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },

    useReplyButtonText: {
      color: Colors.white,
      fontSize: Typography.small,
      fontWeight: "800",
    },

    aiUnavailable: {
      marginTop: Spacing.lg,
      alignItems: "center",
      paddingVertical: 10,
    },

    aiUnavailableText: {
      fontSize: Typography.small,
      color: Colors.textSecondary,
      textAlign: "center",
    },

    retryAIButton: {
      marginTop: 12,
      paddingHorizontal: 16,
      minHeight: 42,
      borderRadius: Radius.lg,
      backgroundColor: Colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },

    retryAIButtonText: {
      color: Colors.white,
      fontSize: Typography.small,
      fontWeight: "700",
    },

    /*
     * ACTIONS
     */

    actions: {
      flexDirection: "row",
      gap: 12,
      marginTop: Spacing.lg,
    },

    actionButton: {
      flex: 1,
      minHeight: 50,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: Radius.lg,
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
    },

    actionButtonActive: {
      borderColor: Colors.primary,
    },

    actionText: {
      fontSize: Typography.small,
      fontWeight: "600",
      color: Colors.text,
    },

    actionTextActive: {
      color: Colors.primary,
    },

    /*
     * READ STATUS
     */

    readStatus: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      marginTop: Spacing.lg,
    },

    readStatusText: {
      fontSize: Typography.caption,
      color: Colors.textSecondary,
    },

    /*
     * LOADING
     */

    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },

    loadingText: {
      marginTop: Spacing.md,
      fontSize: Typography.body,
      color: Colors.textSecondary,
    },

    /*
     * DELETE OVERLAY
     */

    deletingOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor:
        "rgba(0,0,0,0.08)",
    },

    deletingText: {
      marginTop: Spacing.md,
      fontSize: Typography.body,
      fontWeight: "600",
      color: Colors.text,
    },

    /*
     * ERROR
     */

    errorContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: Spacing.xl,
    },

    errorIcon: {
      width: 76,
      height: 76,
      borderRadius: 38,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
    },

    errorTitle: {
      marginTop: Spacing.lg,
      fontSize: Typography.h2,
      fontWeight: "700",
      color: Colors.text,
      textAlign: "center",
    },

    errorMessage: {
      marginTop: Spacing.sm,
      fontSize: Typography.body,
      color: Colors.textSecondary,
      textAlign: "center",
    },

    retryButton: {
      marginTop: Spacing.xl,
      minHeight: 48,
      paddingHorizontal: Spacing.xl,
      borderRadius: Radius.lg,
      backgroundColor: Colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },

    retryButtonText: {
      color: Colors.white,
      fontSize: Typography.body,
      fontWeight: "700",
    },
  });