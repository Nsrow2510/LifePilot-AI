export type EmailProvider =
  | "gmail"
  | "outlook"
  | "yahoo"
  | "imap";

export interface EmailAccount {
  id: string;

  userId: string;

  provider: EmailProvider;

  email: string;

  displayName?: string | null;

  isConnected: boolean;

  createdAt: string;

  updatedAt: string;
}