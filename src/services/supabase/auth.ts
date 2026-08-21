import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import * as SecureStore from "expo-secure-store";

import { supabase } from "@/lib/supabase";

import {
  registerGmailAccount,
} from "@/services/supabase/emailAccounts";

WebBrowser.maybeCompleteAuthSession();

/*
 * ====================================================
 * ACCOUNT-SPECIFIC SECURESTORE KEYS
 * ====================================================
 */

function getGoogleProviderTokenKey(
  accountId: string
) {
  return `lifepilot_google_provider_token_${accountId}`;
}

function getGoogleProviderRefreshTokenKey(
  accountId: string
) {
  return `lifepilot_google_provider_refresh_token_${accountId}`;
}

function getGoogleRefreshCapabilityKey(
  accountId: string
) {
  return `lifepilot_google_refresh_capability_${accountId}`;
}

export type GoogleRefreshCapability =
  | "available"
  | "missing";

/*
 * ====================================================
 * GOOGLE CLIENT ID
 * ====================================================
 */

const GOOGLE_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID;

void GOOGLE_CLIENT_ID;

/*
 * A single account can have many Gmail API requests in flight. Share the
 * refresh promise so an expired access token produces one OAuth refresh, not
 * one refresh request per Gmail request. Different accounts remain isolated.
 */
const activeGoogleRefreshes =
  new Map<string, Promise<string>>();

export class GoogleReauthorizationRequiredError extends Error {
  readonly code:
    | "invalid_grant"
    | "missing_refresh_token";

  constructor(
    code:
      | "invalid_grant"
      | "missing_refresh_token"
  ) {
    super(
      code === "invalid_grant"
        ? "Google authorization is invalid or revoked. Please reconnect Gmail."
        : "Gmail was connected without offline access. Please reconnect Gmail."
    );

    this.name =
      "GoogleReauthorizationRequiredError";
    this.code = code;
  }
}

export function isGoogleReauthorizationRequiredError(
  error: unknown
) {
  return (
    error instanceof
      GoogleReauthorizationRequiredError ||
    (typeof error === "object" &&
      error !== null &&
      "code" in error &&
      ((error as { code?: unknown }).code ===
        "invalid_grant" ||
        (error as { code?: unknown }).code ===
          "missing_refresh_token"))
  );
}

/*
 * ====================================================
 * GET GOOGLE EMAIL
 * ====================================================
 */

async function getGoogleEmail(
  providerToken: string
) {
  const response = await fetch(
    "https://www.googleapis.com/oauth2/v2/userinfo",
    {
      headers: {
        Authorization:
          `Bearer ${providerToken}`,
      },
    }
  );

  if (!response.ok) {
    const errorText =
      await response.text();

    console.error(
      "Failed to get Google user info:",
      errorText
    );

    throw new Error(
      "Unable to determine Google account email."
    );
  }

  const data =
    await response.json();

  if (!data.email) {
    throw new Error(
      "Google did not return an email address."
    );
  }

  return data.email as string;
}

/*
 * ====================================================
 * STORE GOOGLE TOKENS
 * ====================================================
 *
 * IMPORTANT:
 *
 * Access token:
 *   Always replace.
 *
 * Refresh token:
 *   Replace ONLY when Google gives us a new one.
 *
 * This prevents accidentally deleting a perfectly
 * valid refresh token when Google doesn't return one.
 * ====================================================
 */

async function storeGoogleTokens(
  accountId: string,
  providerToken: string,
  providerRefreshToken?: string | null
) {
  if (!accountId) {
    throw new Error(
      "Account ID is required to store Google tokens."
    );
  }

  if (!providerToken) {
    throw new Error(
      "Google access token is required."
    );
  }

  /*
   * Always store latest access token.
   */

  await SecureStore.setItemAsync(
    getGoogleProviderTokenKey(
      accountId
    ),
    providerToken
  );

  /*
   * Only replace refresh token if Google
   * actually returned one.
   */

  let hasRefreshToken = false;

  if (providerRefreshToken) {
    await SecureStore.setItemAsync(
      getGoogleProviderRefreshTokenKey(
        accountId
      ),
      providerRefreshToken
    );

    hasRefreshToken = true;

    console.log(
      "Google refresh token updated for account:",
      accountId
    );
  } else {
    /*
     * IMPORTANT:
     *
     * Do NOT delete the existing refresh token.
     */

    const existingRefreshToken =
      await SecureStore.getItemAsync(
        getGoogleProviderRefreshTokenKey(
          accountId
        )
      );

    hasRefreshToken = !!existingRefreshToken;

    console.log(
      "Existing Google refresh token preserved:",
      !!existingRefreshToken
    );
  }

  await SecureStore.setItemAsync(
    getGoogleRefreshCapabilityKey(accountId),
    hasRefreshToken
      ? "available"
      : "missing"
  );

  console.log(
    "Google access token stored for account:",
    accountId
  );

  return hasRefreshToken;
}

/*
 * ====================================================
 * REGISTER + STORE GMAIL ACCOUNT
 * ====================================================
 */

async function registerAndStoreGmailAccount(
  providerToken: string,
  providerRefreshToken?: string | null
) {
  const gmailEmail =
    await getGoogleEmail(
      providerToken
    );

  console.log(
    "Google Gmail account:",
    gmailEmail
  );

  const account =
    await registerGmailAccount(
      gmailEmail
    );

  console.log(
    "Gmail account registered:",
    account.email
  );

  const hasRefreshToken =
    await storeGoogleTokens(
    account.id,
    providerToken,
    providerRefreshToken
  );

  if (!hasRefreshToken) {
    // The current access token can be used, but this account cannot be
    // refreshed after expiry until the user authorizes offline access.
    console.warn(
      "Gmail account connected without a refresh token:",
      account.id
    );
  }

  return {
    ...account,
    refreshCapability: hasRefreshToken
      ? "available"
      : "missing" as GoogleRefreshCapability,
  };
}

/*
 * ====================================================
 * SIGN IN WITH GOOGLE
 * ====================================================
 */

export async function signInWithGoogle() {
  const redirectTo =
    Linking.createURL(
      "auth/callback"
    );

  console.log(
    "Redirect URL:",
    redirectTo
  );

  const {
    data,
    error,
  } =
    await supabase.auth.signInWithOAuth({
      provider: "google",

      options: {
        redirectTo,

        skipBrowserRedirect: true,

        scopes:
          "https://www.googleapis.com/auth/gmail.modify",

        queryParams: {
          access_type: "offline",

          prompt:
            "consent select_account",

          include_granted_scopes:
            "true",
        },
      },
    });

  if (error) {
    throw error;
  }

  if (!data.url) {
    throw new Error(
      "Failed to start Google Sign-In."
    );
  }

  const result =
    await WebBrowser.openAuthSessionAsync(
      data.url,
      redirectTo
    );

  if (result.type !== "success") {
    return false;
  }

  const url =
    new URL(result.url);

  const params =
    new URLSearchParams(
      url.hash.substring(1)
    );

  const accessToken =
    params.get(
      "access_token"
    );

  const refreshToken =
    params.get(
      "refresh_token"
    );

  const providerToken =
    params.get(
      "provider_token"
    );

  const providerRefreshToken =
    params.get(
      "provider_refresh_token"
    );

  if (
    !accessToken ||
    !refreshToken
  ) {
    throw new Error(
      "Authentication tokens not found."
    );
  }

  /*
   * Create Supabase session.
   */

  const {
    data: sessionData,
    error: sessionError,
  } =
    await supabase.auth.setSession({
      access_token:
        accessToken,

      refresh_token:
        refreshToken,
    });

  if (sessionError) {
    throw sessionError;
  }

  /*
   * Supabase can expose Google tokens
   * through the session as well.
   */

  const googleProviderToken =
    providerToken ??
    sessionData.session
      ?.provider_token ??
    null;

  const googleProviderRefreshToken =
    providerRefreshToken ??
    sessionData.session
      ?.provider_refresh_token ??
    null;

  /*
   * Register Gmail account.
   */

  if (googleProviderToken) {
    try {
      await registerAndStoreGmailAccount(
        googleProviderToken,
        googleProviderRefreshToken
      );
    } catch (error) {
      console.error(
        "Failed to register Gmail account:",
        error
      );
    }
  }

  return true;
}

/*
 * ====================================================
 * CONNECT ADDITIONAL GMAIL ACCOUNT
 * ====================================================
 */

export async function connectGmail() {
  const {
    data: { user },
  } =
    await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "You must be logged in to connect Gmail."
    );
  }

  const redirectTo =
    Linking.createURL(
      "gmail/callback"
    );

  const {
    data,
    error,
  } =
    await supabase.auth.signInWithOAuth({
      provider: "google",

      options: {
        redirectTo,

        skipBrowserRedirect: true,

        scopes:
          "https://www.googleapis.com/auth/gmail.modify",

        queryParams: {
          access_type: "offline",

          prompt:
            "select_account consent",

          include_granted_scopes:
            "true",
        },
      },
    });

  if (error) {
    throw error;
  }

  if (!data.url) {
    throw new Error(
      "Failed to start Gmail connection."
    );
  }

  const result =
    await WebBrowser.openAuthSessionAsync(
      data.url,
      redirectTo
    );

  if (result.type !== "success") {
    return false;
  }

  const url =
    new URL(result.url);

  const params =
    new URLSearchParams(
      url.hash.substring(1)
    );

  const providerToken =
    params.get(
      "provider_token"
    );

  const providerRefreshToken =
    params.get(
      "provider_refresh_token"
    );

  if (!providerToken) {
    throw new Error(
      "Gmail access token was not returned. Please try connecting Gmail again."
    );
  }

  const account =
    await registerAndStoreGmailAccount(
      providerToken,
      providerRefreshToken
    );

  console.log(
    "Additional Gmail account connected:",
    account.email
  );

  return account;
}

/*
 * ====================================================
 * RECONNECT EXISTING GMAIL ACCOUNT
 * ====================================================
 */

export async function reconnectGmail(
  accountId: string
) {
  if (!accountId) {
    throw new Error(
      "Gmail account ID is required."
    );
  }

  const {
    data: { user },
  } =
    await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "You must be logged in to reconnect Gmail."
    );
  }

  /*
   * Find existing account.
   */

  const {
    data: account,
    error: accountError,
  } =
    await supabase
      .from("email_accounts")
      .select("*")
      .eq("id", accountId)
      .eq("user_id", user.id)
      .eq("provider", "gmail")
      .maybeSingle();

  if (accountError) {
    throw accountError;
  }

  if (!account) {
    throw new Error(
      "Gmail account not found."
    );
  }

  const redirectTo =
    Linking.createURL(
      "gmail/reconnect"
    );

  const {
    data,
    error,
  } =
    await supabase.auth.signInWithOAuth({
      provider: "google",

      options: {
        redirectTo,

        skipBrowserRedirect: true,

        scopes:
          "https://www.googleapis.com/auth/gmail.modify",

        queryParams: {
          access_type: "offline",

          prompt:
            "select_account consent",

          include_granted_scopes:
            "true",
        },
      },
    });

  if (error) {
    throw error;
  }

  if (!data.url) {
    throw new Error(
      "Failed to start Gmail reconnection."
    );
  }

  const result =
    await WebBrowser.openAuthSessionAsync(
      data.url,
      redirectTo
    );

  if (result.type !== "success") {
    return null;
  }

  const url =
    new URL(result.url);

  const params =
    new URLSearchParams(
      url.hash.substring(1)
    );

  const providerToken =
    params.get(
      "provider_token"
    );

  const providerRefreshToken =
    params.get(
      "provider_refresh_token"
    );

  if (!providerToken) {
    throw new Error(
      "Google did not return a Gmail access token."
    );
  }

  /*
   * Verify the Google account selected
   * during reconnect.
   */

  const gmailEmail =
    await getGoogleEmail(
      providerToken
    );

  const expectedEmail =
    account.email
      .trim()
      .toLowerCase();

  const selectedEmail =
    gmailEmail
      .trim()
      .toLowerCase();

  if (
    selectedEmail !==
    expectedEmail
  ) {
    throw new Error(
      `Wrong Google account selected. Please select ${account.email}.`
    );
  }

  /*
   * IMPORTANT:
   *
   * Store tokens against the EXISTING
   * account ID.
   *
   * Never create another account row.
   */

  await storeGoogleTokens(
    account.id,
    providerToken,
    providerRefreshToken
  );

  /*
   * Verify the newly stored token.
   */

  const verifiedEmail =
    await getGoogleEmail(
      providerToken
    );

  if (
    verifiedEmail
      .trim()
      .toLowerCase() !==
    expectedEmail
  ) {
    throw new Error(
      "Gmail account verification failed."
    );
  }

  /*
   * Mark existing account connected.
   */

  const {
    data: updatedAccount,
    error: updateError,
  } =
    await supabase
      .from("email_accounts")
      .update({
        is_connected: true,

        updated_at:
          new Date().toISOString(),
      })
      .eq("id", account.id)
      .eq("user_id", user.id)
      .select()
      .single();

  if (updateError) {
    throw updateError;
  }

  return {
    id:
      updatedAccount.id,

    userId:
      updatedAccount.user_id,

    provider:
      updatedAccount.provider,

    email:
      updatedAccount.email,

    displayName:
      updatedAccount.display_name,

    isConnected:
      updatedAccount.is_connected,

    createdAt:
      updatedAccount.created_at,

    updatedAt:
      updatedAccount.updated_at,
  };
}

/*
 * ====================================================
 * GET GOOGLE ACCESS TOKEN
 * ====================================================
 */

export async function getGoogleProviderToken(
  accountId: string
) {
  return SecureStore.getItemAsync(
    getGoogleProviderTokenKey(
      accountId
    )
  );
}

/*
 * ====================================================
 * GET GOOGLE REFRESH TOKEN
 * ====================================================
 */

export async function getGoogleProviderRefreshToken(
  accountId: string
) {
  return SecureStore.getItemAsync(
    getGoogleProviderRefreshTokenKey(
      accountId
    )
  );
}

export async function getGoogleRefreshCapability(
  accountId: string
): Promise<GoogleRefreshCapability> {
  const capability =
    await SecureStore.getItemAsync(
      getGoogleRefreshCapabilityKey(accountId)
    );

  if (
    capability === "available" ||
    capability === "missing"
  ) {
    return capability;
  }

  // Accounts linked before this marker was introduced are inferred from the
  // existing token without changing or deleting it.
  return (await getGoogleProviderRefreshToken(accountId))
    ? "available"
    : "missing";
}

/*
 * ====================================================
 * REFRESH GOOGLE ACCESS TOKEN
 * ====================================================
 */

export async function refreshGoogleProviderToken(
  accountId: string
) {
  const activeRefresh =
    activeGoogleRefreshes.get(accountId);

  if (activeRefresh) {
    return activeRefresh;
  }

  const refreshPromise =
    refreshGoogleProviderTokenForAccount(accountId);

  activeGoogleRefreshes.set(
    accountId,
    refreshPromise
  );

  try {
    return await refreshPromise;
  } finally {
    if (
      activeGoogleRefreshes.get(accountId) ===
      refreshPromise
    ) {
      activeGoogleRefreshes.delete(accountId);
    }
  }
}

async function refreshGoogleProviderTokenForAccount(
  accountId: string
) {
  const refreshToken =
    await getGoogleProviderRefreshToken(
      accountId
    );

  if (!refreshToken) {
    throw new GoogleReauthorizationRequiredError(
      "missing_refresh_token"
    );
  }

  try {
    const {
      data,
      error,
    } =
      await supabase.functions.invoke(
        "refresh-google-token",
        {
          body: {
            refreshToken,
          },
        }
      );

    if (error) {
      let details =
        error.message ??
        "Unknown token refresh error.";
      let errorCode: string | null = null;

      try {
        const context =
          (error as any)?.context;

        if (
          context &&
          typeof context.json ===
            "function"
        ) {
          const body =
            await context.json();

          if (typeof body?.error === "string") {
            errorCode = body.error;
          }

          if (body?.error_description) {
            details =
              body.error_description;
          } else if (
            body?.error
          ) {
            details =
              body.error;
          }
        }
      } catch {
        // Ignore response parsing failure.
      }

      const lower =
        details.toLowerCase();

      if (
        errorCode === "invalid_grant" ||
        lower.includes("invalid_grant")
      ) {
        throw new GoogleReauthorizationRequiredError(
          "invalid_grant"
        );
      }

      throw new Error(
        `Unable to refresh Google access token: ${details}`
      );
    }

    if (!data?.access_token) {
      throw new Error(
        "Google did not return a new access token."
      );
    }

    /*
     * Store new access token.
     */

    await SecureStore.setItemAsync(
      getGoogleProviderTokenKey(
        accountId
      ),
      data.access_token
    );

    /*
     * Replace refresh token ONLY if Google
     * returned a new one.
     */

    if (data.refresh_token) {
      await SecureStore.setItemAsync(
        getGoogleProviderRefreshTokenKey(
          accountId
        ),
        data.refresh_token
      );
    }

    return data.access_token;
  } catch (error) {
    console.error(
      "Google access token refresh failed for account:",
      accountId
    );

    throw error;
  }
}

/*
 * ====================================================
 * CLEAR GOOGLE TOKENS
 * ====================================================
 */

export async function clearGoogleProviderTokens(
  accountId: string
) {
  await SecureStore.deleteItemAsync(
    getGoogleProviderTokenKey(
      accountId
    )
  );

  await SecureStore.deleteItemAsync(
    getGoogleProviderRefreshTokenKey(
      accountId
    )
  );

  console.log(
    "Google tokens cleared:",
    accountId
  );
}
