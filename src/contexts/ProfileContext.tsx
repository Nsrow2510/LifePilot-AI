import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { useAuth } from "@/hooks/useAuth";

import {
  getProfile,
  saveProfile,
} from "@/services/supabase/profile";

interface Profile {
  id: string;
  full_name: string;
  avatar_url?: string | null;
}

interface ProfileContextType {
  profile: Profile | null;
  loading: boolean;

  refreshProfile: () => Promise<void>;

  updateProfile: (
    full_name: string
  ) => Promise<void>;

  clearProfile: () => void;
}

const ProfileContext =
  createContext<ProfileContextType | undefined>(
    undefined
  );

export function ProfileProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();

  const [profile, setProfile] =
    useState<Profile | null>(null);

  const [loading, setLoading] =
    useState(true);

  async function refreshProfile() {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const data = await getProfile(user.id);

      if (data) {
        setProfile(data);
      } else {
        // First-time user
        setProfile({
          id: user.id,
          full_name: "",
          avatar_url: null,
        });
      }
    } catch (error) {
      console.log("Profile Error:", error);

      setProfile({
        id: user.id,
        full_name: "",
        avatar_url: null,
      });
    } finally {
      setLoading(false);
    }
  }

  async function updateProfile(
    full_name: string
  ) {
    if (!user) return;

    await saveProfile(user.id, full_name);

    setProfile({
      id: user.id,
      full_name,
      avatar_url: profile?.avatar_url ?? null,
    });
  }

  function clearProfile() {
    setProfile(null);
  }

  useEffect(() => {
    refreshProfile();
  }, [user]);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        loading,
        refreshProfile,
        updateProfile,
        clearProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfileContext() {
  const context =
    useContext(ProfileContext);

  if (!context) {
    throw new Error(
      "useProfileContext must be used inside ProfileProvider"
    );
  }

  return context;
}