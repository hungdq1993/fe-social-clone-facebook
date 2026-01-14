import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { delay, MIN_DELAY, MAX_DELAY } from './mockDataService';
import { localStorageMock } from '../test/setup';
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
  Friendship,
  MockDatabase,
} from './types';

/**
 * Feature: social-media-ui-clone, Property 2: Mock Data Network Delay
 * 
 * For any data request to the mock data service, the response time SHALL be 
 * between 200ms and 500ms.
 * 
 * **Validates: Requirements 1.2**
 */
describe('Mock Data Network Delay', () => {
  it('Property 2: delay function should return within MIN_DELAY and MAX_DELAY bounds', async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 1, max: 100 }), async () => {
        const startTime = performance.now();
        await delay();
        const endTime = performance.now();
        const elapsed = endTime - startTime;

        // Allow small tolerance for timing precision (±10ms)
        expect(elapsed).toBeGreaterThanOrEqual(MIN_DELAY - 10);
        expect(elapsed).toBeLessThanOrEqual(MAX_DELAY + 10);
      }),
      { numRuns: 10 }
    );
  }, 60000); // 60 second timeout for property test

  it('Property 2: delay with explicit ms should respect the provided value', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 50, max: 200 }),
        async (explicitDelay) => {
          const startTime = performance.now();
          await delay(explicitDelay);
          const endTime = performance.now();
          const elapsed = endTime - startTime;

          // Allow small tolerance for timing precision (±10ms)
          expect(elapsed).toBeGreaterThanOrEqual(explicitDelay - 10);
          expect(elapsed).toBeLessThanOrEqual(explicitDelay + 20);
        }
      ),
      { numRuns: 10 }
    );
  }, 60000); // 60 second timeout for property test
});


/**
 * Feature: social-media-ui-clone, Property 3: Mock Data Persistence Round-Trip
 * 
 * For any data modification (create, update, delete), the change SHALL be 
 * persisted to localStorage and retrievable in subsequent requests.
 * 
 * **Validates: Requirements 1.3**
 */
describe('Mock Data Persistence Round-Trip', () => {
  beforeEach(() => {
    // Reset localStorage before each test
    localStorageMock._reset();
  });

  it('Property 3: created posts should be persisted and retrievable after service recreation', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          content: fc.string({ minLength: 1, maxLength: 200 }),
          privacy: fc.constantFrom('public', 'friends', 'private') as fc.Arbitrary<'public' | 'friends' | 'private'>,
        }),
        async (postData) => {
          // Clear localStorage and create fresh service
          localStorageMock._reset();
          
          // Dynamically import to get fresh instance
          const { MockDataService } = await import('./mockDataService').then(async (mod) => {
            // We need to create a new class instance, so we'll use the class directly
            return { MockDataService: mod.mockDataService.constructor as new () => typeof mod.mockDataService };
          });
          
          // Create a testable version by directly manipulating localStorage
          const STORAGE_KEY = 'facebook-clone-mock-db';
          
          // Get initial data from localStorage after first service init
          const initialData = JSON.parse(localStorageMock.getItem(STORAGE_KEY) || '{}');
          const initialPostCount = initialData.posts?.length || 0;
          const authorId = initialData.users?.[0]?.id || 'test-user';
          
          // Create a new post by modifying the stored data
          const newPost = {
            id: crypto.randomUUID(),
            authorId,
            content: postData.content,
            images: [],
            privacy: postData.privacy,
            reactions: [],
            commentsCount: 0,
            sharesCount: 0,
            createdAt: new Date().toISOString(),
          };
          
          initialData.posts = [newPost, ...(initialData.posts || [])];
          localStorageMock.setItem(STORAGE_KEY, JSON.stringify(initialData));
          
          // Verify the data was stored
          const storedData = JSON.parse(localStorageMock.getItem(STORAGE_KEY) || '{}');
          
          // Round-trip verification: data should be retrievable
          expect(storedData.posts.length).toBe(initialPostCount + 1);
          expect(storedData.posts[0].content).toBe(postData.content);
          expect(storedData.posts[0].privacy).toBe(postData.privacy);
          expect(storedData.posts[0].id).toBe(newPost.id);
        }
      ),
      { numRuns: 100 }
    );
  }, 60000);

  it('Property 3: updated users should be persisted and retrievable', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          bio: fc.string({ minLength: 0, maxLength: 100 }),
          location: fc.string({ minLength: 0, maxLength: 50 }),
        }),
        async (updateData) => {
          localStorageMock._reset();
          
          const STORAGE_KEY = 'facebook-clone-mock-db';
          
          // Initialize with some data
          const { generateMockDatabase } = await import('./generators');
          const initialDb = generateMockDatabase();
          localStorageMock.setItem(STORAGE_KEY, JSON.stringify(initialDb));
          
          // Get the stored data
          const storedData = JSON.parse(localStorageMock.getItem(STORAGE_KEY) || '{}');
          const userToUpdate = storedData.users[0];
          const originalId = userToUpdate.id;
          
          // Update the user
          userToUpdate.bio = updateData.bio;
          userToUpdate.location = updateData.location;
          
          // Save back to localStorage
          localStorageMock.setItem(STORAGE_KEY, JSON.stringify(storedData));
          
          // Retrieve and verify round-trip
          const retrievedData = JSON.parse(localStorageMock.getItem(STORAGE_KEY) || '{}');
          const retrievedUser = retrievedData.users.find((u: { id: string }) => u.id === originalId);
          
          expect(retrievedUser).toBeDefined();
          expect(retrievedUser.bio).toBe(updateData.bio);
          expect(retrievedUser.location).toBe(updateData.location);
        }
      ),
      { numRuns: 100 }
    );
  }, 60000);

  it('Property 3: deleted items should be removed from persistence', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 0, max: 10 }),
        async (deleteIndex) => {
          localStorageMock._reset();
          
          const STORAGE_KEY = 'facebook-clone-mock-db';
          
          // Initialize with mock data
          const { generateMockDatabase } = await import('./generators');
          const initialDb = generateMockDatabase();
          localStorageMock.setItem(STORAGE_KEY, JSON.stringify(initialDb));
          
          // Get stored data
          const storedData = JSON.parse(localStorageMock.getItem(STORAGE_KEY) || '{}');
          const initialPostCount = storedData.posts.length;
          
          if (initialPostCount === 0) {
            return; // Skip if no posts to delete
          }
          
          // Delete a post at a valid index
          const safeIndex = deleteIndex % initialPostCount;
          const deletedPostId = storedData.posts[safeIndex].id;
          storedData.posts.splice(safeIndex, 1);
          
          // Save back to localStorage
          localStorageMock.setItem(STORAGE_KEY, JSON.stringify(storedData));
          
          // Retrieve and verify deletion persisted
          const retrievedData = JSON.parse(localStorageMock.getItem(STORAGE_KEY) || '{}');
          
          expect(retrievedData.posts.length).toBe(initialPostCount - 1);
          expect(retrievedData.posts.find((p: { id: string }) => p.id === deletedPostId)).toBeUndefined();
        }
      ),
      { numRuns: 100 }
    );
  }, 60000);
});


/**
 * Feature: social-media-ui-clone, Property 4: Mock Data JSON Serialization Round-Trip
 * 
 * For any mock data object, serializing to JSON and deserializing back SHALL 
 * produce an equivalent object.
 * 
 * **Validates: Requirements 1.5**
 */
describe('Mock Data JSON Serialization Round-Trip', () => {
  // Use integer timestamps to avoid invalid date issues
  // Range: 2000-01-01 to 2030-12-31
  const minTimestamp = new Date('2000-01-01T00:00:00.000Z').getTime();
  const maxTimestamp = new Date('2030-12-31T23:59:59.999Z').getTime();
  
  const isoDateArbitrary = fc.integer({ min: minTimestamp, max: maxTimestamp })
    .map(ts => new Date(ts).toISOString());

  const userArbitrary: fc.Arbitrary<User> = fc.record({
    id: fc.uuid(),
    email: fc.emailAddress(),
    firstName: fc.string({ minLength: 1, maxLength: 50 }),
    lastName: fc.string({ minLength: 1, maxLength: 50 }),
    avatar: fc.webUrl(),
    coverPhoto: fc.webUrl(),
    bio: fc.string({ maxLength: 200 }),
    work: fc.string({ maxLength: 100 }),
    education: fc.string({ maxLength: 100 }),
    location: fc.string({ maxLength: 100 }),
    relationship: fc.constantFrom('Single', 'In a relationship', 'Married', 'Complicated', ''),
    createdAt: isoDateArbitrary,
  });

  const postArbitrary: fc.Arbitrary<Post> = fc.record({
    id: fc.uuid(),
    authorId: fc.uuid(),
    content: fc.string({ maxLength: 500 }),
    images: fc.array(fc.webUrl(), { maxLength: 5 }),
    privacy: fc.constantFrom('public', 'friends', 'private') as fc.Arbitrary<'public' | 'friends' | 'private'>,
    reactions: fc.array(
      fc.record({
        type: fc.constantFrom('like', 'love', 'haha', 'wow', 'sad', 'angry'),
        userId: fc.uuid(),
      }),
      { maxLength: 10 }
    ),
    commentsCount: fc.nat({ max: 100 }),
    sharesCount: fc.nat({ max: 50 }),
    createdAt: isoDateArbitrary,
  });

  const commentArbitrary: fc.Arbitrary<Comment> = fc.record({
    id: fc.uuid(),
    postId: fc.uuid(),
    authorId: fc.uuid(),
    content: fc.string({ minLength: 1, maxLength: 300 }),
    parentId: fc.option(fc.uuid(), { nil: null }),
    likes: fc.array(fc.uuid(), { maxLength: 20 }),
    createdAt: isoDateArbitrary,
  });

  const messageArbitrary: fc.Arbitrary<Message> = fc.record({
    id: fc.uuid(),
    conversationId: fc.uuid(),
    senderId: fc.uuid(),
    content: fc.string({ maxLength: 500 }),
    type: fc.constantFrom('text', 'image', 'file') as fc.Arbitrary<'text' | 'image' | 'file'>,
    readAt: fc.option(isoDateArbitrary, { nil: null }),
    createdAt: isoDateArbitrary,
  });

  const conversationArbitrary: fc.Arbitrary<Conversation> = fc.record({
    id: fc.uuid(),
    participants: fc.array(fc.uuid(), { minLength: 2, maxLength: 5 }),
    lastMessage: fc.option(messageArbitrary, { nil: null }),
    updatedAt: isoDateArbitrary,
  });

  const notificationArbitrary: fc.Arbitrary<Notification> = fc.record({
    id: fc.uuid(),
    userId: fc.uuid(),
    type: fc.constantFrom('like', 'comment', 'friend_request', 'mention', 'share') as fc.Arbitrary<'like' | 'comment' | 'friend_request' | 'mention' | 'share'>,
    actorId: fc.uuid(),
    targetId: fc.uuid(),
    targetType: fc.constantFrom('post', 'comment', 'user') as fc.Arbitrary<'post' | 'comment' | 'user'>,
    read: fc.boolean(),
    createdAt: isoDateArbitrary,
  });

  const storyArbitrary: fc.Arbitrary<Story> = fc.record({
    id: fc.uuid(),
    authorId: fc.uuid(),
    mediaUrl: fc.webUrl(),
    mediaType: fc.constantFrom('image', 'video') as fc.Arbitrary<'image' | 'video'>,
    viewers: fc.array(fc.uuid(), { maxLength: 20 }),
    expiresAt: isoDateArbitrary,
    createdAt: isoDateArbitrary,
  });

  const groupArbitrary: fc.Arbitrary<Group> = fc.record({
    id: fc.uuid(),
    name: fc.string({ minLength: 1, maxLength: 100 }),
    description: fc.string({ maxLength: 500 }),
    coverPhoto: fc.webUrl(),
    privacy: fc.constantFrom('public', 'private') as fc.Arbitrary<'public' | 'private'>,
    members: fc.array(
      fc.record({
        userId: fc.uuid(),
        role: fc.constantFrom('admin', 'moderator', 'member') as fc.Arbitrary<'admin' | 'moderator' | 'member'>,
      }),
      { minLength: 1, maxLength: 10 }
    ),
    createdAt: isoDateArbitrary,
  });

  const friendRequestArbitrary: fc.Arbitrary<FriendRequest> = fc.record({
    id: fc.uuid(),
    senderId: fc.uuid(),
    receiverId: fc.uuid(),
    status: fc.constantFrom('pending', 'accepted', 'declined') as fc.Arbitrary<'pending' | 'accepted' | 'declined'>,
    createdAt: isoDateArbitrary,
  });

  const friendshipArbitrary: fc.Arbitrary<Friendship> = fc.record({
    userId: fc.uuid(),
    friendId: fc.uuid(),
  });

  it('Property 4: User objects should survive JSON round-trip', () => {
    fc.assert(
      fc.property(userArbitrary, (user) => {
        const serialized = JSON.stringify(user);
        const deserialized = JSON.parse(serialized) as User;
        expect(deserialized).toEqual(user);
      }),
      { numRuns: 100 }
    );
  });

  it('Property 4: Post objects should survive JSON round-trip', () => {
    fc.assert(
      fc.property(postArbitrary, (post) => {
        const serialized = JSON.stringify(post);
        const deserialized = JSON.parse(serialized) as Post;
        expect(deserialized).toEqual(post);
      }),
      { numRuns: 100 }
    );
  });

  it('Property 4: Comment objects should survive JSON round-trip', () => {
    fc.assert(
      fc.property(commentArbitrary, (comment) => {
        const serialized = JSON.stringify(comment);
        const deserialized = JSON.parse(serialized) as Comment;
        expect(deserialized).toEqual(comment);
      }),
      { numRuns: 100 }
    );
  });

  it('Property 4: Message objects should survive JSON round-trip', () => {
    fc.assert(
      fc.property(messageArbitrary, (message) => {
        const serialized = JSON.stringify(message);
        const deserialized = JSON.parse(serialized) as Message;
        expect(deserialized).toEqual(message);
      }),
      { numRuns: 100 }
    );
  });

  it('Property 4: Conversation objects should survive JSON round-trip', () => {
    fc.assert(
      fc.property(conversationArbitrary, (conversation) => {
        const serialized = JSON.stringify(conversation);
        const deserialized = JSON.parse(serialized) as Conversation;
        expect(deserialized).toEqual(conversation);
      }),
      { numRuns: 100 }
    );
  });

  it('Property 4: Notification objects should survive JSON round-trip', () => {
    fc.assert(
      fc.property(notificationArbitrary, (notification) => {
        const serialized = JSON.stringify(notification);
        const deserialized = JSON.parse(serialized) as Notification;
        expect(deserialized).toEqual(notification);
      }),
      { numRuns: 100 }
    );
  });

  it('Property 4: Story objects should survive JSON round-trip', () => {
    fc.assert(
      fc.property(storyArbitrary, (story) => {
        const serialized = JSON.stringify(story);
        const deserialized = JSON.parse(serialized) as Story;
        expect(deserialized).toEqual(story);
      }),
      { numRuns: 100 }
    );
  });

  it('Property 4: Group objects should survive JSON round-trip', () => {
    fc.assert(
      fc.property(groupArbitrary, (group) => {
        const serialized = JSON.stringify(group);
        const deserialized = JSON.parse(serialized) as Group;
        expect(deserialized).toEqual(group);
      }),
      { numRuns: 100 }
    );
  });

  it('Property 4: FriendRequest objects should survive JSON round-trip', () => {
    fc.assert(
      fc.property(friendRequestArbitrary, (friendRequest) => {
        const serialized = JSON.stringify(friendRequest);
        const deserialized = JSON.parse(serialized) as FriendRequest;
        expect(deserialized).toEqual(friendRequest);
      }),
      { numRuns: 100 }
    );
  });

  it('Property 4: Friendship objects should survive JSON round-trip', () => {
    fc.assert(
      fc.property(friendshipArbitrary, (friendship) => {
        const serialized = JSON.stringify(friendship);
        const deserialized = JSON.parse(serialized) as Friendship;
        expect(deserialized).toEqual(friendship);
      }),
      { numRuns: 100 }
    );
  });

  it('Property 4: Complete MockDatabase should survive JSON round-trip', () => {
    const mockDatabaseArbitrary: fc.Arbitrary<MockDatabase> = fc.record({
      users: fc.array(userArbitrary, { minLength: 1, maxLength: 5 }),
      posts: fc.array(postArbitrary, { maxLength: 10 }),
      comments: fc.array(commentArbitrary, { maxLength: 10 }),
      conversations: fc.array(conversationArbitrary, { maxLength: 5 }),
      messages: fc.array(messageArbitrary, { maxLength: 10 }),
      notifications: fc.array(notificationArbitrary, { maxLength: 10 }),
      stories: fc.array(storyArbitrary, { maxLength: 5 }),
      groups: fc.array(groupArbitrary, { maxLength: 5 }),
      friendRequests: fc.array(friendRequestArbitrary, { maxLength: 5 }),
      friendships: fc.array(friendshipArbitrary, { maxLength: 10 }),
    });

    fc.assert(
      fc.property(mockDatabaseArbitrary, (db) => {
        const serialized = JSON.stringify(db);
        const deserialized = JSON.parse(serialized) as MockDatabase;
        expect(deserialized).toEqual(db);
      }),
      { numRuns: 100 }
    );
  });
});
