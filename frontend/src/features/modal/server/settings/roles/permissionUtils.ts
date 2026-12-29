import { ServerPermissions, ServerPermissionsEnum } from "@custom-types/types";

export const PERMISSION_KEYS: (keyof ServerPermissions)[] = [
  "OWNER",
  "ADMIN",

  "SEND_MESSAGES",
  "DELETE_MESSAGES",

  "BAN_MEMBERS",
  "KICK_MEMBERS",
  "RENAME_MEMBERS",
  "MUTE_MEMBERS",
  "DEAFEN_MEMBERS",

  "CONNECT_VOICE",
  "VIEW_PRIVATE_CHANNELS",
  "GENERATE_INVITE",
  "DELETE_INVITE",

  "RENAME_SERVER",
  "MANAGE_ROLES",
  "MANAGE_CHANNELS",
  "UPLOAD_SERVER_LOGO",
] as const;

export const MANAGE_SERVER_SETTINGS_PERMISSIONS = [
  ServerPermissionsEnum.ADMIN,
  ServerPermissionsEnum.RENAME_SERVER,
  ServerPermissionsEnum.MANAGE_CHANNELS,
  ServerPermissionsEnum.MANAGE_ROLES,
  ServerPermissionsEnum.DELETE_INVITE,
  ServerPermissionsEnum.BAN_MEMBERS,
  ServerPermissionsEnum.UPLOAD_SERVER_LOGO,
];

export function hasPermission(
  permission: ServerPermissionsEnum,
  permissions: string[]
) {
  if (!permissions) return;
  return permissions.includes(permission);
}

export function isOwner(permissions: string[]) {
  if (!permissions) return false;
  return permissions.includes("OWNER");
}

export const defaultPermissions: ServerPermissions = {
  OWNER: false,
  ADMIN: false,

  SEND_MESSAGES: false,
  DELETE_MESSAGES: false,

  BAN_MEMBERS: false,
  KICK_MEMBERS: false,
  RENAME_MEMBERS: false,
  MUTE_MEMBERS: false,
  DEAFEN_MEMBERS: false,

  CONNECT_VOICE: false,
  VIEW_PRIVATE_CHANNELS: false,
  GENERATE_INVITE: false,
  DELETE_INVITE: false,

  RENAME_SERVER: false,
  MANAGE_ROLES: false,
  MANAGE_CHANNELS: false,
  UPLOAD_SERVER_LOGO: false,
};
