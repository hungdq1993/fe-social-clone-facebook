import type {
  User,
  Post,
  Comment,
  Message,
  Conversation,
  Notification,
  Story,
  Group,
  FriendRequest,
  MockDatabase,
} from './types';
import { generateMockDatabase } from './generators';

const STORAGE_KEY = 'facebook-clone-mock-db';
export const MIN_DELAY = 200;
export const MAX_DELAY = 500;

// Simulate network delay
export function delay(ms?: number): Promise<void> {
  const delayMs = ms ?? Math.floor(Math.random() * (MAX_DELAY - MIN_DELAY + 1)) + MIN_DELAY;
  return new Promise(resolve => setTimeout(resolve, delayMs));
}

class MockDataService {
  private db: MockDatabase;
  private currentUserId: string | null = null;

  constructor() {
    this.db = this.loadFromStorage() ?? generateMockDatabase();
    this.saveToStorage();
    // Set first user as current user by default
    if (this.db.users.length > 0) {
      this.currentUserId = this.db.users[0].id;
    }
  }

  private loadFromStorage(): MockDatabase | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as MockDatabase;
      }
    } catch (error) {
      console.error('Failed to load mock data from storage:', error);
    }
    return null;
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
    } catch (error) {
      console.error('Failed to save mock data to storage:', error);
    }
  }


  // Reset database to fresh state
  resetDatabase(): void {
    this.db = generateMockDatabase();
    this.saveToStorage();
    if (this.db.users.length > 0) {
      this.currentUserId = this.db.users[0].id;
    }
  }

  // ==================== Users ====================

  async getUsers(): Promise<User[]> {
    await delay();
    return [...this.db.users];
  }

  async getUserById(id: string): Promise<User | null> {
    await delay();
    return this.db.users.find(u => u.id === id) ?? null;
  }

  async getCurrentUser(): Promise<User> {
    await delay();
    const user = this.db.users.find(u => u.id === this.currentUserId);
    if (!user) {
      throw new Error('No current user set');
    }
    return user;
  }

  setCurrentUser(userId: string): void {
    this.currentUserId = userId;
  }

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    await delay();
    const index = this.db.users.findIndex(u => u.id === id);
    if (index === -1) {
      throw new Error('User not found');
    }
    this.db.users[index] = { ...this.db.users[index], ...data };
    this.saveToStorage();
    return this.db.users[index];
  }

  // ==================== Posts ====================

  async getPosts(page: number = 1, limit: number = 10): Promise<{ posts: Post[]; hasMore: boolean }> {
    await delay();
    const start = (page - 1) * limit;
    const end = start + limit;
    const sortedPosts = [...this.db.posts].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const posts = sortedPosts.slice(start, end);
    return {
      posts,
      hasMore: end < sortedPosts.length,
    };
  }

  async getPostById(id: string): Promise<Post | null> {
    await delay();
    return this.db.posts.find(p => p.id === id) ?? null;
  }

  async getPostsByUserId(userId: string): Promise<Post[]> {
    await delay();
    return this.db.posts
      .filter(p => p.authorId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }


  async createPost(data: Omit<Post, 'id' | 'createdAt'>): Promise<Post> {
    await delay();
    const newPost: Post = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.db.posts.unshift(newPost);
    this.saveToStorage();
    return newPost;
  }

  async updatePost(id: string, data: Partial<Post>): Promise<Post> {
    await delay();
    const index = this.db.posts.findIndex(p => p.id === id);
    if (index === -1) {
      throw new Error('Post not found');
    }
    this.db.posts[index] = { ...this.db.posts[index], ...data };
    this.saveToStorage();
    return this.db.posts[index];
  }

  async deletePost(id: string): Promise<void> {
    await delay();
    const index = this.db.posts.findIndex(p => p.id === id);
    if (index === -1) {
      throw new Error('Post not found');
    }
    this.db.posts.splice(index, 1);
    // Also delete associated comments
    this.db.comments = this.db.comments.filter(c => c.postId !== id);
    this.saveToStorage();
  }

  async toggleReaction(postId: string, userId: string, type: string): Promise<Post> {
    await delay();
    const post = this.db.posts.find(p => p.id === postId);
    if (!post) {
      throw new Error('Post not found');
    }
    
    const existingIndex = post.reactions.findIndex(r => r.userId === userId);
    if (existingIndex !== -1) {
      // Remove existing reaction
      post.reactions.splice(existingIndex, 1);
    } else {
      // Add new reaction
      post.reactions.push({ type, userId });
    }
    
    this.saveToStorage();
    return post;
  }

  // ==================== Comments ====================

  async getCommentsByPostId(postId: string): Promise<Comment[]> {
    await delay();
    return this.db.comments
      .filter(c => c.postId === postId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async createComment(data: Omit<Comment, 'id' | 'createdAt'>): Promise<Comment> {
    await delay();
    const newComment: Comment = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.db.comments.push(newComment);
    
    // Update post comment count
    const post = this.db.posts.find(p => p.id === data.postId);
    if (post) {
      post.commentsCount++;
    }
    
    this.saveToStorage();
    return newComment;
  }


  async deleteComment(id: string): Promise<void> {
    await delay();
    const index = this.db.comments.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error('Comment not found');
    }
    const comment = this.db.comments[index];
    this.db.comments.splice(index, 1);
    
    // Update post comment count
    const post = this.db.posts.find(p => p.id === comment.postId);
    if (post) {
      post.commentsCount = Math.max(0, post.commentsCount - 1);
    }
    
    this.saveToStorage();
  }

  async toggleCommentLike(commentId: string, userId: string): Promise<Comment> {
    await delay();
    const comment = this.db.comments.find(c => c.id === commentId);
    if (!comment) {
      throw new Error('Comment not found');
    }
    
    const likeIndex = comment.likes.indexOf(userId);
    if (likeIndex !== -1) {
      comment.likes.splice(likeIndex, 1);
    } else {
      comment.likes.push(userId);
    }
    
    this.saveToStorage();
    return comment;
  }

  // ==================== Friends ====================

  async getFriends(userId: string): Promise<User[]> {
    await delay();
    const friendIds = this.db.friendships
      .filter(f => f.userId === userId || f.friendId === userId)
      .map(f => f.userId === userId ? f.friendId : f.userId);
    
    return this.db.users.filter(u => friendIds.includes(u.id));
  }

  async getFriendRequests(userId: string): Promise<FriendRequest[]> {
    await delay();
    return this.db.friendRequests.filter(
      r => r.receiverId === userId && r.status === 'pending'
    );
  }

  async getFriendSuggestions(userId: string): Promise<User[]> {
    await delay();
    const friends = await this.getFriends(userId);
    const friendIds = new Set(friends.map(f => f.id));
    friendIds.add(userId);
    
    // Get friends of friends who are not already friends
    const suggestions = new Map<string, { user: User; mutualCount: number }>();
    
    for (const friend of friends) {
      const friendsOfFriend = await this.getFriends(friend.id);
      for (const fof of friendsOfFriend) {
        if (!friendIds.has(fof.id)) {
          const existing = suggestions.get(fof.id);
          if (existing) {
            existing.mutualCount++;
          } else {
            suggestions.set(fof.id, { user: fof, mutualCount: 1 });
          }
        }
      }
    }
    
    return Array.from(suggestions.values())
      .sort((a, b) => b.mutualCount - a.mutualCount)
      .map(s => s.user)
      .slice(0, 10);
  }


  async sendFriendRequest(senderId: string, receiverId: string): Promise<FriendRequest> {
    await delay();
    const newRequest: FriendRequest = {
      id: crypto.randomUUID(),
      senderId,
      receiverId,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    this.db.friendRequests.push(newRequest);
    this.saveToStorage();
    return newRequest;
  }

  async acceptFriendRequest(requestId: string): Promise<void> {
    await delay();
    const request = this.db.friendRequests.find(r => r.id === requestId);
    if (!request) {
      throw new Error('Friend request not found');
    }
    
    request.status = 'accepted';
    this.db.friendships.push({
      userId: request.senderId,
      friendId: request.receiverId,
    });
    this.saveToStorage();
  }

  async declineFriendRequest(requestId: string): Promise<void> {
    await delay();
    const request = this.db.friendRequests.find(r => r.id === requestId);
    if (!request) {
      throw new Error('Friend request not found');
    }
    request.status = 'declined';
    this.saveToStorage();
  }

  async unfriend(userId: string, friendId: string): Promise<void> {
    await delay();
    const index = this.db.friendships.findIndex(
      f => (f.userId === userId && f.friendId === friendId) ||
           (f.userId === friendId && f.friendId === userId)
    );
    if (index !== -1) {
      this.db.friendships.splice(index, 1);
      this.saveToStorage();
    }
  }

  // ==================== Messages ====================

  async getConversations(userId: string): Promise<Conversation[]> {
    await delay();
    return this.db.conversations
      .filter(c => c.participants.includes(userId))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    await delay();
    return this.db.messages
      .filter(m => m.conversationId === conversationId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }


  async sendMessage(data: Omit<Message, 'id' | 'createdAt'>): Promise<Message> {
    await delay();
    const newMessage: Message = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.db.messages.push(newMessage);
    
    // Update conversation's last message
    const conversation = this.db.conversations.find(c => c.id === data.conversationId);
    if (conversation) {
      conversation.lastMessage = newMessage;
      conversation.updatedAt = newMessage.createdAt;
    }
    
    this.saveToStorage();
    return newMessage;
  }

  async markAsRead(conversationId: string, userId: string): Promise<void> {
    await delay();
    const now = new Date().toISOString();
    this.db.messages
      .filter(m => m.conversationId === conversationId && m.senderId !== userId && !m.readAt)
      .forEach(m => { m.readAt = now; });
    this.saveToStorage();
  }

  // ==================== Notifications ====================

  async getNotifications(userId: string): Promise<Notification[]> {
    await delay();
    return this.db.notifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await delay();
    const notification = this.db.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      this.saveToStorage();
    }
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await delay();
    this.db.notifications
      .filter(n => n.userId === userId)
      .forEach(n => { n.read = true; });
    this.saveToStorage();
  }

  getUnreadNotificationCount(userId: string): number {
    return this.db.notifications.filter(n => n.userId === userId && !n.read).length;
  }


  // ==================== Stories ====================

  async getStories(): Promise<Story[]> {
    await delay();
    const now = new Date();
    return this.db.stories
      .filter(s => new Date(s.expiresAt) > now)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createStory(data: Omit<Story, 'id' | 'createdAt' | 'expiresAt'>): Promise<Story> {
    await delay();
    const now = new Date();
    const newStory: Story = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
    };
    this.db.stories.unshift(newStory);
    this.saveToStorage();
    return newStory;
  }

  async viewStory(storyId: string, userId: string): Promise<void> {
    await delay();
    const story = this.db.stories.find(s => s.id === storyId);
    if (story && !story.viewers.includes(userId)) {
      story.viewers.push(userId);
      this.saveToStorage();
    }
  }

  // ==================== Groups ====================

  async getGroups(): Promise<Group[]> {
    await delay();
    return [...this.db.groups];
  }

  async getGroupById(id: string): Promise<Group | null> {
    await delay();
    return this.db.groups.find(g => g.id === id) ?? null;
  }

  async getGroupsByUserId(userId: string): Promise<Group[]> {
    await delay();
    return this.db.groups.filter(g => g.members.some(m => m.userId === userId));
  }

  async joinGroup(groupId: string, userId: string): Promise<void> {
    await delay();
    const group = this.db.groups.find(g => g.id === groupId);
    if (!group) {
      throw new Error('Group not found');
    }
    if (!group.members.some(m => m.userId === userId)) {
      group.members.push({ userId, role: 'member' });
      this.saveToStorage();
    }
  }

  async leaveGroup(groupId: string, userId: string): Promise<void> {
    await delay();
    const group = this.db.groups.find(g => g.id === groupId);
    if (!group) {
      throw new Error('Group not found');
    }
    const memberIndex = group.members.findIndex(m => m.userId === userId);
    if (memberIndex !== -1) {
      group.members.splice(memberIndex, 1);
      this.saveToStorage();
    }
  }


  // ==================== Search ====================

  async search(
    query: string,
    type: 'all' | 'people' | 'posts' | 'groups' = 'all'
  ): Promise<{ users: User[]; posts: Post[]; groups: Group[] }> {
    await delay();
    const lowerQuery = query.toLowerCase();
    
    const users = type === 'all' || type === 'people'
      ? this.db.users.filter(u =>
          u.firstName.toLowerCase().includes(lowerQuery) ||
          u.lastName.toLowerCase().includes(lowerQuery) ||
          u.email.toLowerCase().includes(lowerQuery)
        )
      : [];
    
    const posts = type === 'all' || type === 'posts'
      ? this.db.posts.filter(p => p.content.toLowerCase().includes(lowerQuery))
      : [];
    
    const groups = type === 'all' || type === 'groups'
      ? this.db.groups.filter(g =>
          g.name.toLowerCase().includes(lowerQuery) ||
          g.description.toLowerCase().includes(lowerQuery)
        )
      : [];
    
    return { users, posts, groups };
  }

  // ==================== Auth (Mock) ====================

  async login(email: string, _password: string): Promise<User> {
    await delay();
    const user = this.db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      throw new Error('Invalid credentials');
    }
    this.currentUserId = user.id;
    return user;
  }

  async register(data: { firstName: string; lastName: string; email: string }): Promise<User> {
    await delay();
    const existingUser = this.db.users.find(u => u.email.toLowerCase() === data.email.toLowerCase());
    if (existingUser) {
      throw new Error('Email already exists');
    }
    
    const newUser: User = {
      id: crypto.randomUUID(),
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.email}`,
      coverPhoto: 'https://picsum.photos/1200/400',
      bio: '',
      work: '',
      education: '',
      location: '',
      relationship: '',
      createdAt: new Date().toISOString(),
    };
    
    this.db.users.push(newUser);
    this.currentUserId = newUser.id;
    this.saveToStorage();
    return newUser;
  }

  logout(): void {
    this.currentUserId = null;
  }
}

// Export singleton instance
export const mockDataService = new MockDataService();
export default mockDataService;
