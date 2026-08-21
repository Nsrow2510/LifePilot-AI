import "react-native-url-polyfill/auto";

import {
  AppState,
  Platform,
} from "react-native";

import AsyncStorage from
  "@react-native-async-storage/async-storage";

import {
  createClient,
  processLock,
} from "@supabase/supabase-js";

const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL!;

const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase =
  createClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      auth: {
        /*
         * ==================================================
         * SESSION PERSISTENCE
         * ==================================================
         *
         * Supabase session is stored in AsyncStorage.
         *
         * This keeps the LifePilot user logged in
         * after closing/reopening the app.
         */

        storage:
          Platform.OS !== "web"
            ? AsyncStorage
            : undefined,

        persistSession: true,

        autoRefreshToken: true,

        detectSessionInUrl: false,

        lock: processLock,
      },
    }
  );

/*
 * ====================================================
 * SUPABASE AUTO TOKEN REFRESH
 * ====================================================
 *
 * Start refreshing Supabase auth tokens when the
 * application becomes active.
 */

if (Platform.OS !== "web") {
  AppState.addEventListener(
    "change",
    (state) => {
      if (state === "active") {
        supabase.auth.startAutoRefresh();
      } else {
        supabase.auth.stopAutoRefresh();
      }
    }
  );
}