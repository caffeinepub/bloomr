import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export interface Message {
    content: string;
    sender: string;
    messageType: Variant_ai_user;
    timestamp: bigint;
}
export type ChatRoomId = bigint;
export interface ChatRoom {
    id: ChatRoomId;
    participants: Array<UserId>;
    messages: Array<Message>;
    lastActive: bigint;
}
export interface UserProfile {
    age: bigint;
    experienceScore: bigint;
    name: string;
    sector: string;
    stage: Stage;
    traction: Traction;
}
export enum Stage {
    marketFit = "marketFit",
    idea = "idea",
    scaling = "scaling",
    build = "build",
    validation = "validation"
}
export enum Traction {
    inverse = "inverse",
    prod = "prod",
    sqrt = "sqrt",
    positive = "positive"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_ai_user {
    ai = "ai",
    user = "user"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    closeInactiveChatRooms(): Promise<void>;
    createChatRoom(userIds: Array<UserId>): Promise<ChatRoomId>;
    getActiveChatRooms(): Promise<Array<ChatRoom>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getChatRoom(chatRoomId: ChatRoomId): Promise<ChatRoom | null>;
    getUserProfile(userId: UserId): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMessage(roomId: ChatRoomId, content: string): Promise<void>;
    updateUserProfile(profile: UserProfile): Promise<void>;
}
