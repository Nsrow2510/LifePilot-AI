import { create } from "zustand";
import {
  getProfile,
  saveProfile,
} from "@/services/supabase/profile";

interface Profile {
  id: string;
  full_name: string;
  avatar_url?: string | null;
}

interface ProfileStore {
  profile: Profile | null;
  isLoading: boolean;

  loadProfile: (userId: string) => Promise<void>;
  updateProfile: (
    userId: string,
    full_name: string
  ) => Promise<void>;

  setProfile: (profile: Profile) => void;
}

export const useProfileStore =
  create<ProfileStore>((set, get) => ({
    profile: null,
    isLoading: false,

    loadProfile: async (userId) => {
      // Don't fetch again if already loaded
      if (get().profile?.id === userId) return;

      set({ isLoading: true });

      try {
        const profile = await getProfile(userId);

        set({
          profile,
          isLoading: false,
        });
      } catch (error) {
        console.log(error);

        set({
          isLoading: false,
        });
      }
    },

    updateProfile: async (
      userId,
      full_name
    ) => {
      await saveProfile(userId, full_name);

      set((state) => ({
        profile: state.profile
          ? {
              ...state.profile,
              full_name,
            }
          : null,
      }));
    },

    setProfile: (profile) =>
      set({
        profile,
      }),
  }));