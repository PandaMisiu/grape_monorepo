import {
  ChannelGroupType,
  ServerMember,
  ChannelListElement,
  Invite,
  Server,
  ServerRole,
  AssignTakeRoleDTO,
  Ban,
} from "@custom-types/types";
import { PERMISSION_KEYS } from "@features/modal/server/settings/roles/permissionUtils";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface SingleServerState {
  serverName: string;
  ownerID: string;
  position: number;
  channels: Array<ChannelGroupType>;
  members: Array<ServerMember>;
  roles: Array<ServerRole>;
  invites: Array<Invite>;
  bans: Array<Ban>;
  selectedChannelID: string | null;
  isMemberListOpen: boolean;
  isDataFetched: boolean;
  userRoles: Array<ServerRole>;
  userPermissions: Array<string>;
  userMaxPosition: number;
}

type ServerState = Record<string, SingleServerState>; // key = serverID

const initialSingleServerState: SingleServerState = {
  serverName: "",
  ownerID: "",
  position: 0,
  channels: [],
  members: [],
  roles: [],
  invites: [],
  bans: [],
  selectedChannelID: null,
  isMemberListOpen: true,
  isDataFetched: false,
  userRoles: [],
  userPermissions: [],
  userMaxPosition: 9999,
};

const initialState: ServerState = {};

function ensureServer(state: ServerState, serverID: string) {
  if (serverID === undefined) return;

  if (!state[serverID]) {
    state[serverID] = { ...initialSingleServerState };
  }
}

const serverSlice = createSlice({
  name: "server",
  initialState,
  reducers: {
    // NAV
    setServerList(state, action: PayloadAction<Array<Server>>) {
      const servers = action.payload;
      servers.forEach((server) => {
        const { serverID } = server;
        ensureServer(state, serverID);
        state[serverID].serverName = server.name;
        state[serverID].ownerID = server.ownerID || "";
        state[serverID].ownerID = server.ownerID || "";
      });
    },
    renameServer(state, action: PayloadAction<Server>) {
      const { serverID, name } = action.payload;
      ensureServer(state, serverID);
      state[serverID].serverName = name;
    },
    addServer(state, action: PayloadAction<Server>) {
      const { serverID } = action.payload;
      state[serverID] = {
        ...initialSingleServerState,
        serverName: action.payload.name,
        ownerID: action.payload.ownerID || "",
      };
    },
    removeServer(state, action: PayloadAction<string>) {
      const serverID = action.payload;
      delete state[serverID];
    },

    // MISC

    toggleMemberList(state, action: PayloadAction<string>) {
      const serverID = action.payload;
      ensureServer(state, serverID);
      state[serverID].isMemberListOpen = !state[serverID].isMemberListOpen;
    },
    setSelectedChannel(
      state,
      action: PayloadAction<{ serverID: string; channelID: string }>
    ) {
      const { serverID, channelID } = action.payload;
      ensureServer(state, serverID);
      state[serverID].selectedChannelID = channelID;
    },
    setIsDataFetched(
      state,
      action: PayloadAction<{ serverID: string; isFetched: boolean }>
    ) {
      const { serverID, isFetched } = action.payload;
      ensureServer(state, serverID);
      state[serverID].isDataFetched = isFetched;
    },

    // INVITES

    setInvitesList(
      state,
      action: PayloadAction<{ serverID: string; invites: Invite[] }>
    ) {
      const { serverID, invites } = action.payload;
      ensureServer(state, serverID);
      state[serverID].invites = invites;
    },
    addInvite(
      state,
      action: PayloadAction<{ serverID: string; invite: Invite }>
    ) {
      const { serverID, invite } = action.payload;
      ensureServer(state, serverID);

      state[serverID].invites.push(invite);
    },

    // CHANNELS

    setChannelList(
      state,
      action: PayloadAction<{
        serverID: string;
        channels: ChannelGroupType[];
      }>
    ) {
      const { serverID, channels } = action.payload;
      ensureServer(state, serverID);
      state[serverID].channels = [...channels];
    },
    addChannelGroup(
      state,
      action: PayloadAction<{ serverID: string; group: ChannelGroupType }>
    ) {
      const { serverID, group } = action.payload;
      ensureServer(state, serverID);
      state[serverID].channels.push(group);
    },
    deleteChannelGroup(
      state,
      action: PayloadAction<{ serverID: string; groupID: string }>
    ) {
      const { serverID, groupID } = action.payload;
      ensureServer(state, serverID);
      state[serverID].channels = state[serverID].channels.filter(
        (group) => group.groupID !== groupID
      );
    },
    renameChannelGroup(
      state,
      action: PayloadAction<{ serverID: string; group: ChannelGroupType }>
    ) {
      const {
        serverID,
        group: { groupID, groupName },
      } = action.payload;
      ensureServer(state, serverID);
      const foundGroup = state[serverID].channels.find(
        (s) => s.groupID === groupID
      );
      if (foundGroup) {
        foundGroup.groupName = groupName;
      }
    },

    addChannel(
      state,
      action: PayloadAction<{ serverID: string; channel: ChannelListElement }>
    ) {
      const { serverID, channel } = action.payload;
      ensureServer(state, serverID);

      const foundGroup = state[serverID].channels.find(
        (g) => g.groupID === channel.groupID
      );
      if (foundGroup) {
        foundGroup.channels.push(channel);
      }
    },
    renameChannel(
      state,
      action: PayloadAction<{ serverID: string; channel: ChannelListElement }>
    ) {
      const { serverID, channel } = action.payload;
      ensureServer(state, serverID);

      const foundGroup = state[serverID].channels.find(
        (g) => g.groupID === channel.groupID
      );
      if (foundGroup) {
        const foundChannel = foundGroup.channels.find(
          (s) => s.channelID === channel.channelID
        );
        if (foundChannel) {
          foundChannel.channelName = channel.channelName;
        }
      }
    },
    deleteChannel(
      state,
      action: PayloadAction<{ serverID: string; channelID: string }>
    ) {
      const { serverID, channelID } = action.payload;
      ensureServer(state, serverID);

      const foundGroup = state[serverID].channels.find((group) =>
        group.channels.some((channel) => channel.channelID === channelID)
      );
      if (foundGroup) {
        foundGroup.channels = foundGroup.channels.filter(
          (channel) => channel.channelID !== channelID
        );
      }
    },

    // MEMBERS

    setMembersList(
      state,
      action: PayloadAction<{ serverID: string; members: ServerMember[] }>
    ) {
      const { serverID, members } = action.payload;
      ensureServer(state, serverID);
      state[serverID].members = members;
    },
    addMember(
      state,
      action: PayloadAction<{ serverID: string; member: ServerMember }>
    ) {
      const { serverID, member } = action.payload;
      ensureServer(state, serverID);

      state[serverID].members.push(member);
    },
    removeMember(
      state,
      action: PayloadAction<{ serverID: string; userID: string }>
    ) {
      const { serverID, userID } = action.payload;
      ensureServer(state, serverID);
      console.log("MEMBERS", state[serverID].members);
      state[serverID].members = state[serverID].members.filter(
        (member) => member.userID !== userID
      );
    },
    changeServerUsername(
      state,
      action: PayloadAction<{ serverID: string; member: ServerMember }>
    ) {
      const { serverID, member } = action.payload;
      ensureServer(state, serverID);

      state[serverID].members = state[serverID].members.map((m) =>
        m.memberID === member.memberID ? member : m
      );
    },

    // ROLES

    setRolesList(
      state,
      action: PayloadAction<{ serverID: string; roles: ServerRole[] }>
    ) {
      const { serverID, roles } = action.payload;
      ensureServer(state, serverID);
      state[serverID].roles = roles;
    },
    addRole(
      state,
      action: PayloadAction<{ serverID: string; role: ServerRole }>
    ) {
      const { serverID, role } = action.payload;
      ensureServer(state, serverID);

      state[serverID].roles.push(role);
    },
    editRole(
      state,
      action: PayloadAction<{ serverID: string; role: ServerRole }>
    ) {
      const { serverID, role } = action.payload;
      ensureServer(state, serverID);

      const index = state[serverID].roles.findIndex(
        (r) => r.roleID === role.roleID
      );
      state[serverID].roles[index] = role;
    },

    deleteRole(
      state,
      action: PayloadAction<{ serverID: string; roleID: string }>
    ) {
      const { serverID, roleID } = action.payload;
      ensureServer(state, serverID);
      state[serverID].roles = state[serverID].roles.filter(
        (role) => role.roleID !== roleID
      );
    },

    assignRole(
      state,
      action: PayloadAction<{ serverID: string; assignData: AssignTakeRoleDTO }>
    ) {
      const { serverID, assignData } = action.payload;
      ensureServer(state, serverID);
      const member = state[serverID].members.find(
        (m) => m.userID === assignData.userID
      );
      member?.roles.push(assignData.roleID);
    },

    takeRole(
      state,
      action: PayloadAction<{ serverID: string; assignData: AssignTakeRoleDTO }>
    ) {
      const { serverID, assignData } = action.payload;
      ensureServer(state, serverID);
      const member = state[serverID].members.find(
        (m) => m.userID === assignData.userID
      );
      if (member?.roles.includes(assignData.roleID)) {
        member.roles = member.roles.filter(
          (roleID) => roleID !== assignData.roleID
        );
      }
    },

    updateMemberRoles(
      state,
      action: PayloadAction<{ serverID: string; roleID: string }>
    ) {
      const { serverID, roleID } = action.payload;
      ensureServer(state, serverID);

      const server = state[serverID];

      Object.values(server.members).forEach((member) => {
        member.roles = member.roles.filter((r) => r !== roleID);
      });
    },

    setUserRoles(
      state,
      action: PayloadAction<{ serverID: string; roles: ServerRole[] }>
    ) {
      const { serverID, roles } = action.payload;
      ensureServer(state, serverID);

      state[serverID].userRoles = roles;
    },
    setUserPermissions(
      state,
      action: PayloadAction<{
        serverID: string;
        permissions: string[];
      }>
    ) {
      const { serverID, permissions } = action.payload;
      ensureServer(state, serverID);

      state[serverID].userPermissions = permissions;
    },
    updateUserPermissionsAndRoles(
      state,
      action: PayloadAction<{
        serverID: string;
        userID: string;
      }>
    ) {
      const { serverID, userID } = action.payload;
      ensureServer(state, serverID);

      const { members, roles, ownerID } = state[serverID];

      const userRolesIDs = members.find((m) => m.userID === userID)?.roles;
      const userRoles = roles.filter((r) => userRolesIDs?.includes(r.roleID));
      let maxPosition = userRoles.length
        ? Math.min(...userRoles.map((r) => r.position))
        : 9999;
      const isAdmin = userRoles.some((role) =>
        role.permissions.includes("ADMIN")
      );

      const userPermissions = new Set<string>();
      if (ownerID === userID || isAdmin) {
        PERMISSION_KEYS.forEach((perm) => userPermissions.add(perm));
      } else {
        userRoles.forEach((role) => {
          role.permissions?.forEach((perm) => {
            userPermissions.add(perm);
          });
        });
      }

      if (ownerID === userID) maxPosition = -1;

      state[serverID].userRoles = userRoles;
      state[serverID].userPermissions = Array.from(userPermissions);
      state[serverID].userMaxPosition = maxPosition;
    },

    // BANS

    setBanList(
      state,
      action: PayloadAction<{
        serverID: string;
        bans: Ban[];
      }>
    ) {
      const { serverID, bans } = action.payload;
      ensureServer(state, serverID);

      state[serverID].bans = bans;
    },

    addBan(
      state,
      action: PayloadAction<{
        serverID: string;
        ban: Ban;
      }>
    ) {
      const { serverID, ban } = action.payload;

      ensureServer(state, serverID);

      state[serverID].bans.push(ban);
    },
    removeBan(
      state,
      action: PayloadAction<{
        serverID: string;
        banID: string;
      }>
    ) {
      const { serverID, banID } = action.payload;
      if (!state[serverID]) return;

      ensureServer(state, serverID);

      state[serverID].bans = state[serverID].bans.filter(
        (b) => b.banID !== banID
      );
    },
  },
});

export default serverSlice;
