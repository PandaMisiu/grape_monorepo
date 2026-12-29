package org.mb.server_service.model.util;

public enum PermissionType {
    ADMIN, // gives all permissions except deleting server, ONLY owner can give this
    // MESSAGES
    SEND_MESSAGES,
    DELETE_MESSAGES,
    // MEMBERS
    BAN_MEMBERS,
    KICK_MEMBERS,
    RENAME_MEMBERS,
    MUTE_MEMBERS,
    DEAFEN_MEMBERS,
    // MISC
    CONNECT_VOICE,
    VIEW_PRIVATE_CHANNELS,
    GENERATE_INVITE,
    DELETE_INVITE,
    // SERVER
    RENAME_SERVER,
    MANAGE_ROLES,
    MANAGE_CHANNELS, // create/edit/delete channels and groups
    UPLOAD_SERVER_LOGO,
    
    // CHECK_LOGS,
    //...
}
