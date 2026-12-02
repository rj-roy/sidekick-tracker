export type TrackingPreferences = {
  openTracking: boolean;
  linkClickTracking: boolean;
  replyDetection: boolean;
  gmailBadge: boolean;
  ignoreOwnOpens: boolean;
};

export type NotificationPreferences = {
  desktop: boolean;
  dailyDigest: boolean;
  weeklyReport: boolean;
  clickAlerts: boolean;
};

export type UserProfile = {
  id: string;
  email: string;
  name: string;
  picture?: string;
  company?: string;
  jobTitle?: string;
  timezone: string;
  language: string;
};

export type ConnectedAccount = {
  provider: "google" | "outlook";
  connected: boolean;
  email?: string;
  scopes?: string[];
  updatedAt?: string;
};

export type UserSettingsData = {
  profile: UserProfile;
  trackingPreferences: TrackingPreferences;
  notificationPreferences: NotificationPreferences;
  connectedAccounts: ConnectedAccount[];
};

export type ProfileUpdate = {
  name?: string;
  email?: string;
  picture?: string | null;
  company?: string | null;
  jobTitle?: string | null;
  timezone?: string;
  language?: string;
};
