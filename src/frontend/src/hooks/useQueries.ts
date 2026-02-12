import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, ChatRoom, ChatRoomId } from '../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to save profile';
      throw new Error(message);
    },
  });
}

export function useGetActiveChatRooms() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ChatRoom[]>({
    queryKey: ['activeChatRooms'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActiveChatRooms();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 5000, // Poll every 5 seconds
  });
}

export function useGetChatRoom(roomId: ChatRoomId) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ChatRoom | null>({
    queryKey: ['chatRoom', roomId.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getChatRoom(roomId);
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 3000, // Poll every 3 seconds for messages
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ roomId, content }: { roomId: ChatRoomId; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.sendMessage(roomId, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['chatRoom', variables.roomId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['activeChatRooms'] });
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to send message';
      throw new Error(message);
    },
  });
}

export function useCreateChatRoom() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userIds: string[]) => {
      if (!actor) throw new Error('Actor not available');
      // Convert string principals to Principal objects
      const { Principal } = await import('@dfinity/principal');
      const principals = userIds.map(id => Principal.fromText(id));
      return actor.createChatRoom(principals);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeChatRooms'] });
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to create chat room';
      throw new Error(message);
    },
  });
}
