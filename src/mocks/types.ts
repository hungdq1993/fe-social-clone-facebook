// Mock Data Types for Social Media UI Clone

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar: string;
  coverPhoto: string;
  bio: string;
  work: string;
  education: string;
  location: string;
  relationship: string;
  createdAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  content: string;
  images: string[];
  privacy: 'public' | 'friends' | 'private';
  reactions: { type: string; userId: string }[];
  commentsCount: number;
  sharesCount: number;
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  parentId: string | null;
  likes: string[];
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'file';
  readAt: string | null;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participants: string[];
  lastMessage: Message | null;
  updatedAt: string;
}


export interface Notification {
  id: string;
  userId: string;
  type: 'like' | 'comment' | 'friend_request' | 'mention' | 'share';
  actorId: string;
  targetId: string;
  targetType: 'post' | 'comment' | 'user';
  read: boolean;
  createdAt: string;
}

export interface Story {
  id: string;
  authorId: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  viewers: string[];
  expiresAt: string;
  createdAt: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  coverPhoto: string;
  privacy: 'public' | 'private';
  members: { userId: string; role: 'admin' | 'moderator' | 'member' }[];
  createdAt: string;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  receiverId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface Friendship {
  userId: string;
  friendId: string;
}

// Mock Database structure for localStorage persistence
export interface MockDatabase {
  users: User[];
  posts: Post[];
  comments: Comment[];
  conversations: Conversation[];
  messages: Message[];
  notifications: Notification[];
  stories: Story[];
  groups: Group[];
  friendRequests: FriendRequest[];
  friendships: Friendship[];
}
