import List "mo:core/List";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Ordering "mo:core/Order";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type UserId = Principal;
  type ChatRoomId = Nat;

  // User Profile (Onboarding)
  type Traction = { #sqrt; #positive; #inverse; #prod };
  type Stage = {
    #idea;
    #validation;
    #build;
    #marketFit;
    #scaling;
  };

  public type UserProfile = {
    name : Text;
    stage : Stage;
    sector : Text;
    age : Nat;
    traction : Traction;
    experienceScore : Nat; // Used to match users
  };

  // Chatroom (Backend only)
  public type Message = {
    sender : Text; // sender name
    content : Text;
    timestamp : Int;
    messageType : { #user; #ai };
  };

  public type ChatRoom = {
    id : ChatRoomId;
    participants : [UserId];
    messages : [Message];
    lastActive : Int;
  };

  // Persistent storage
  var nextChatRoomId = 0;

  let userProfiles = Map.empty<UserId, UserProfile>();
  let chatRooms = Map.empty<ChatRoomId, ChatRoom>();

  // Required: Get caller's own profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  // Required: Save caller's own profile
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Required: Get another user's profile (with restrictions)
  public query ({ caller }) func getUserProfile(userId : UserId) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    
    // Users can view their own profile or admins can view any profile
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    
    userProfiles.get(userId);
  };

  // Legacy update function - kept for backward compatibility but secured
  public shared ({ caller }) func updateUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };
    
    switch (userProfiles.get(caller)) {
      case (?_) {
        userProfiles.add(caller, profile);
      };
      case (null) { Runtime.trap("User not found. Did you start the onboarding process?") };
    };
  };

  // Helper function to check if user is participant in a chat room
  private func isParticipant(userId : UserId, room : ChatRoom) : Bool {
    room.participants.find<UserId>(func(p) { Principal.equal(p, userId) }) != null;
  };

  // ChatRooms persistent getters - only participants can view
  public query ({ caller }) func getChatRoom(chatRoomId : ChatRoomId) : async ?ChatRoom {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view chat rooms");
    };
    
    switch (chatRooms.get(chatRoomId)) {
      case (null) { null };
      case (?room) {
        // Only participants or admins can view the chat room
        if (not isParticipant(caller, room) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only participants can view this chat room");
        };
        ?room;
      };
    };
  };

  // Persistent chats - only authenticated users can create
  public shared ({ caller }) func createChatRoom(userIds : [UserId]) : async ChatRoomId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create chat rooms");
    };
    
    let chatRoomId = nextChatRoomId;
    let newChatRoom : ChatRoom = {
      id = nextChatRoomId;
      participants = userIds;
      messages = [];
      lastActive = Time.now();
    };

    chatRooms.add(chatRoomId, newChatRoom);
    nextChatRoomId += 1;
    chatRoomId;
  };

  // Persistent chats - only participants can send messages
  public shared ({ caller }) func sendMessage(roomId : ChatRoomId, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };
    
    // Intentionally non-reentrant as only intended for dev branches of Bloomr
    switch (chatRooms.get(roomId)) {
      case (null) { Runtime.trap("ChatRoom not found") };
      case (?room) {
        // Verify caller is a participant
        if (not isParticipant(caller, room)) {
          Runtime.trap("Unauthorized: Only participants can send messages in this chat room");
        };
        
        let senderName = switch (userProfiles.get(caller)) {
          case (null) { Runtime.trap("Unknown user") };
          case (?profile) { profile.name };
        };

        let newMsg : Message = {
          sender = senderName;
          content;
          timestamp = Time.now();
          messageType = #user;
        };

        let updatedRoom : ChatRoom = {
          id = roomId;
          participants = room.participants;
          messages = room.messages.concat([newMsg]);
          lastActive = Time.now();
        };

        chatRooms.add(roomId, updatedRoom);
      };
    };
  };

  // Persistent chatroom closure - admin only
  public shared ({ caller }) func closeInactiveChatRooms() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can close inactive chat rooms");
    };
    
    let now = Time.now();
    let inactiveRooms = List.empty<(ChatRoomId, ChatRoom)>();

    for (entry in chatRooms.entries()) {
      if (now - entry.1.lastActive > 7200000000000) {
        inactiveRooms.add(entry);
      };
    };

    for (inactiveRoom in inactiveRooms.values()) {
      chatRooms.remove(inactiveRoom.0);
    };
  };

  ///////////////////////////////////////////////////////////////////
  // Chat Matching Logic
  ///////////////////////////////////////////////////////////////////

  module ChatRoom {
    // Compare ChatRooms by lastActive time
    public func compareByLastActive(a : ChatRoom, b : ChatRoom) : Ordering.Order {
      Int.compare(a.lastActive, b.lastActive);
    };
  };

  // This sorts ChatRooms by lastActive time - only authenticated users
  public query ({ caller }) func getActiveChatRooms() : async [ChatRoom] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view active chat rooms");
    };
    
    // Filter to only show rooms where caller is a participant
    let allRooms = chatRooms.values().toArray();
    let userRooms = allRooms.filter(func(room) {
      isParticipant(caller, room) or AccessControl.isAdmin(accessControlState, caller);
    });
    
    userRooms.sort(ChatRoom.compareByLastActive);
  };
};
