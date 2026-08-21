export interface Email {
  id: string;

  userId: string;

  accountId: string;

  gmailMessageId: string;

  senderName: string;

  senderEmail: string;

  subject: string;

  body: string;

  htmlBody?: string | null;

  images?: any[];

  preview: string;

  receivedAt: string;

  isRead: boolean;

  isStarred: boolean;

  isImportant: boolean;

  isTrash: boolean;

  createdAt: string;

  updatedAt: string;
}