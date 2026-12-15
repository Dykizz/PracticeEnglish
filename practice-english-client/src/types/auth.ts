export const Role = {
  SuperAdmin: "SuperAdmin",
  Admin: "Admin",
  ContentEditor: "ContentEditor",
  Moderator: "Moderator",
  User: "User",
} as const;

export type RoleType = (typeof Role)[keyof typeof Role] | (string & {});

export const AppPermissions = {
  AdminPanel: {
    Access: "AdminPanel.Access",
    DashboardView: "Dashboard.View",
  },
  Users: {
    View: "Users.View",
    Create: "Users.Create",
    Update: "Users.Update",
    Lock: "Users.Lock",
    AssignRole: "Users.AssignRole",
    Delete: "Users.Delete",
  },
  Roles: {
    View: "Roles.View",
    Create: "Roles.Create",
    Update: "Roles.Update",
    Delete: "Roles.Delete",
  },
  Topics: {
    Create: "Topics.Create",
    Update: "Topics.Update",
    Delete: "Topics.Delete",
  },
  Articles: {
    ViewUnpublished: "Articles.ViewUnpublished",
    Create: "Articles.Create",
    Update: "Articles.Update",
    Delete: "Articles.Delete",
    Publish: "Articles.Publish",
  },
  Decks: {
    ViewAll: "Decks.ViewAll",
    CreateSystem: "Decks.CreateSystem",
    UpdateSystem: "Decks.UpdateSystem",
    DeleteSystem: "Decks.DeleteSystem",
    Publish: "Decks.Publish",
    VocabulariesCreate: "Vocabularies.Create",
    VocabulariesUpdate: "Vocabularies.Update",
    VocabulariesDelete: "Vocabularies.Delete",
  },
  PicturePractice: {
    Create: "PicturePractice.Create",
    Update: "PicturePractice.Update",
    Delete: "PicturePractice.Delete",
  },
  SpeakingPractice: {
    Create: "SpeakingPractice.Create",
    Update: "SpeakingPractice.Update",
    Delete: "SpeakingPractice.Delete",
  },
  ToeicExams: {
    ViewUnpublished: "ToeicExams.ViewUnpublished",
    ViewAllSessions: "ToeicExams.ViewAllSessions",
    Create: "ToeicExams.Create",
    Update: "ToeicExams.Update",
    Delete: "ToeicExams.Delete",
    Publish: "ToeicExams.Publish",
  },
  Media: {
    Upload: "Media.Upload",
    Delete: "Media.Delete",
  },
  AiCredits: {
    View: "AiCredits.View",
    Adjust: "AiCredits.Adjust",
    UpdateSettings: "AiCredits.UpdateSettings",
    Bypass: "AiCredits.Bypass",
  },
  Feedbacks: {
    View: "Feedbacks.View",
    Manage: "Feedbacks.Manage",
    Delete: "Feedbacks.Delete",
  },
  Notifications: {
    View: "Notifications.View",
    Send: "Notifications.Send",
    Delete: "Notifications.Delete",
  },
} as const;

export interface UserDto {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  dailyGoal?: number;
  token: string;
  hierarchyLevel?: number;
  roles?: RoleType[];
  permissions?: string[];
}

export interface GoogleLoginDto {
  idToken: string;
}
