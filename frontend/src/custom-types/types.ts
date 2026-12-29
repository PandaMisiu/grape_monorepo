export type ChannelType = "TEXT" | "VOICE";
export type ChannelListElement = {
  channelID: string;
  channelName: string;
  channelType: ChannelType;
  position?: number;
  groupID?: string;
  userCount?: number | null;
};

export type ModalType =
  | "none"
  | "createChannelGroup"
  | "createChannel"
  | "createServer"
  | "joinServer"
  | "serverSettings"
  | "serverInvite"
  | "editChannel"
  | "userSettings"
  | "editMessage"
  | "createOrJoinServer"
  | "changeServerUsername";

export type ChannelGroupType = {
  groupID: string;
  groupName: string;
  position?: number;
  channels: Array<ChannelListElement>;
};

export type FontSize =
  | "xs"
  | "sm"
  | "base"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl";

export type ChatMessageType = {
  messageID: string;
  destinationID: string;
  userID: string;
  content: string;
  createdAt: string;
  editedAt: string | null;
};

export type SimpleUserData = {
  userID: string;
  displayUsername: string;
  username: string;
};

export type FullUserData = {
  userID: string;
  displayUsername: string;
  username: string;
  email: string;
  birthDate: string;
  phoneNumber: string;
};

export type ServerSettingsItemType =
  | "manageServer"
  | "manageChannels"
  | "roles"
  | "members"
  | "invites"
  | "bans"
  | "";

export type ChannelSettingsItemType = "manageChannel" | "access";

export type ServerMember = {
  memberID: string;
  serverID: string;
  userID: string;
  joinedAt: string;
  roles: Array<string>;
  serverUsername: string;
};

export type Invite = {
  inviteID: string;
  serverID: string;
  code: string;
  createdBy: string;
  createdAt: string;
  expiresAt: string | null;
};

export type Server = {
  serverID: string;
  name: string;
  ownerID?: string;
};

export type FriendInviteDTO = {
  inviteID: string;
  senderID: string;
  receiverID: string;
  status: string;
};

export type FriendshipDTO = {
  friendshipID: string;
  user1ID: string;
  user2ID: string;
};

export type FriendshipElement = {
  friendshipID: string;
  friendID: string;
};

export type UserSettingsItemType = "manageAccount";

export type PrivateChatExtended = {
  chatID: string;
  user1ID: string;
  user2ID: string;
  lastMessageSentAt: string;
};

export type PrivateChat = {
  chatID: string;
  friendID: string;
  lastMessageSentAt: string;
};

export enum ServerPermissionsEnum {
  OWNER = "OWNER",
  ADMIN = "ADMIN",

  // MESSAGES
  SEND_MESSAGES = "SEND_MESSAGES",
  DELETE_MESSAGES = "DELETE_MESSAGES",

  // MEMBERS
  BAN_MEMBERS = "BAN_MEMBERS",
  KICK_MEMBERS = "KICK_MEMBERS",
  RENAME_MEMBERS = "RENAME_MEMBERS",
  MUTE_MEMBERS = "MUTE_MEMBERS",
  DEAFEN_MEMBERS = "DEAFEN_MEMBERS",

  // MISC
  CONNECT_VOICE = "CONNECT_VOICE",
  VIEW_PRIVATE_CHANNELS = "VIEW_PRIVATE_CHANNELS",
  GENERATE_INVITE = "GENERATE_INVITE",
  DELETE_INVITE = "DELETE_INVITE",

  // SERVER
  RENAME_SERVER = "RENAME_SERVER",
  MANAGE_ROLES = "MANAGE_ROLES",
  MANAGE_CHANNELS = "MANAGE_CHANNELS",
  UPLOAD_SERVER_LOGO = "UPLOAD_SERVER_LOGO",
}

export type ServerPermissions = {
  OWNER?: boolean;
  ADMIN?: boolean;

  // MESSAGES
  SEND_MESSAGES?: boolean;
  DELETE_MESSAGES?: boolean;

  // MEMBERS
  BAN_MEMBERS?: boolean;
  KICK_MEMBERS?: boolean;
  RENAME_MEMBERS?: boolean;
  MUTE_MEMBERS?: boolean;
  DEAFEN_MEMBERS?: boolean;

  // MISC
  CONNECT_VOICE?: boolean;
  VIEW_PRIVATE_CHANNELS?: boolean;
  GENERATE_INVITE?: boolean;
  DELETE_INVITE?: boolean;

  // SERVER
  RENAME_SERVER?: boolean;
  MANAGE_ROLES?: boolean;
  MANAGE_CHANNELS?: boolean;
  UPLOAD_SERVER_LOGO?: boolean;
};

export type ServerRole = {
  roleID: string;
  roleName: string;
  serverID: string;
  position: number;
  permissions: string[];
};

export type RoleReorder = {
  roleID: string;
  position: number;
};

export type AssignTakeRoleDTO = {
  serverID: string;
  roleID: string;
  userID: string;
};

export type Ban = {
  banID: string;
  serverID: string;
  userID: string;
  bannedBy: string;
  bannedAt: string;
};

export type ServerOrder = {
  serverID: string;
  position: number;
};
