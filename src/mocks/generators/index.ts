import { faker } from '@faker-js/faker';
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
} from '../types';

// Generate Users
export function generateUsers(count: number): User[] {
  return Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    email: faker.internet.email(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    avatar: faker.image.avatar(),
    coverPhoto: faker.image.urlPicsumPhotos({ width: 1200, height: 400 }),
    bio: faker.lorem.sentence(),
    work: faker.company.name(),
    education: faker.company.name() + ' University',
    location: faker.location.city() + ', ' + faker.location.country(),
    relationship: faker.helpers.arrayElement(['Single', 'In a relationship', 'Married', 'Complicated', '']),
    createdAt: faker.date.past({ years: 3 }).toISOString(),
  }));
}

// Generate Posts
export function generatePosts(count: number, users: User[]): Post[] {
  return Array.from({ length: count }, () => {
    const author = faker.helpers.arrayElement(users);
    const imageCount = faker.helpers.arrayElement([0, 0, 0, 1, 1, 2, 3, 4, 5]);
    const images = Array.from({ length: imageCount }, () =>
      faker.image.urlPicsumPhotos({ width: 800, height: 600 })
    );

    // Generate random reactions from random users
    const reactionCount = faker.number.int({ min: 0, max: 50 });
    const reactions = Array.from({ length: reactionCount }, () => ({
      type: faker.helpers.arrayElement(['like', 'love', 'haha', 'wow', 'sad', 'angry']),
      userId: faker.helpers.arrayElement(users).id,
    }));

    return {
      id: faker.string.uuid(),
      authorId: author.id,
      content: faker.lorem.paragraphs({ min: 1, max: 3 }),
      images,
      privacy: faker.helpers.arrayElement(['public', 'friends', 'private'] as const),
      reactions,
      commentsCount: faker.number.int({ min: 0, max: 30 }),
      sharesCount: faker.number.int({ min: 0, max: 10 }),
      createdAt: faker.date.recent({ days: 30 }).toISOString(),
    };
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// Generate Comments
export function generateComments(count: number, posts: Post[], users: User[]): Comment[] {
  const comments: Comment[] = [];
  
  for (let i = 0; i < count; i++) {
    const post = faker.helpers.arrayElement(posts);
    const author = faker.helpers.arrayElement(users);
    const existingCommentsForPost = comments.filter(c => c.postId === post.id && c.parentId === null);
    
    // 30% chance of being a reply to an existing comment
    const isReply = existingCommentsForPost.length > 0 && faker.datatype.boolean({ probability: 0.3 });
    const parentComment = isReply ? faker.helpers.arrayElement(existingCommentsForPost) : null;
    
    comments.push({
      id: faker.string.uuid(),
      postId: post.id,
      authorId: author.id,
      content: faker.lorem.sentences({ min: 1, max: 3 }),
      parentId: parentComment?.id ?? null,
      likes: faker.helpers.arrayElements(users.map(u => u.id), { min: 0, max: 10 }),
      createdAt: faker.date.recent({ days: 7 }).toISOString(),
    });
  }
  
  return comments.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}


// Generate Messages for a conversation
function generateMessagesForConversation(
  conversationId: string,
  participants: string[],
  count: number
): Message[] {
  return Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    conversationId,
    senderId: faker.helpers.arrayElement(participants),
    content: faker.lorem.sentences({ min: 1, max: 3 }),
    type: faker.helpers.arrayElement(['text', 'text', 'text', 'image', 'file'] as const),
    readAt: faker.datatype.boolean({ probability: 0.7 }) ? faker.date.recent({ days: 1 }).toISOString() : null,
    createdAt: faker.date.recent({ days: 7 }).toISOString(),
  })).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

// Generate Conversations and Messages
export function generateConversationsAndMessages(
  users: User[],
  conversationCount: number,
  messagesPerConversation: number
): { conversations: Conversation[]; messages: Message[] } {
  const conversations: Conversation[] = [];
  const allMessages: Message[] = [];

  for (let i = 0; i < conversationCount; i++) {
    const participantCount = faker.helpers.arrayElement([2, 2, 2, 3, 4]);
    const participants = faker.helpers.arrayElements(users, participantCount).map(u => u.id);
    const conversationId = faker.string.uuid();
    
    const messages = generateMessagesForConversation(conversationId, participants, messagesPerConversation);
    allMessages.push(...messages);
    
    const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
    
    conversations.push({
      id: conversationId,
      participants,
      lastMessage,
      updatedAt: lastMessage?.createdAt ?? faker.date.recent({ days: 7 }).toISOString(),
    });
  }

  return {
    conversations: conversations.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    messages: allMessages,
  };
}


// Generate Notifications
export function generateNotifications(count: number, users: User[], posts: Post[]): Notification[] {
  return Array.from({ length: count }, () => {
    const user = faker.helpers.arrayElement(users);
    const actor = faker.helpers.arrayElement(users.filter(u => u.id !== user.id));
    const type = faker.helpers.arrayElement(['like', 'comment', 'friend_request', 'mention', 'share'] as const);
    
    let targetId: string;
    let targetType: 'post' | 'comment' | 'user';
    
    if (type === 'friend_request') {
      targetId = actor.id;
      targetType = 'user';
    } else {
      const post = faker.helpers.arrayElement(posts);
      targetId = post.id;
      targetType = 'post';
    }

    return {
      id: faker.string.uuid(),
      userId: user.id,
      type,
      actorId: actor.id,
      targetId,
      targetType,
      read: faker.datatype.boolean({ probability: 0.6 }),
      createdAt: faker.date.recent({ days: 14 }).toISOString(),
    };
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// Generate Stories
export function generateStories(count: number, users: User[]): Story[] {
  const now = new Date();
  
  return Array.from({ length: count }, () => {
    const author = faker.helpers.arrayElement(users);
    const createdAt = faker.date.recent({ days: 1 });
    const expiresAt = new Date(createdAt.getTime() + 24 * 60 * 60 * 1000); // 24 hours after creation
    
    return {
      id: faker.string.uuid(),
      authorId: author.id,
      mediaUrl: faker.image.urlPicsumPhotos({ width: 1080, height: 1920 }),
      mediaType: faker.helpers.arrayElement(['image', 'image', 'image', 'video'] as const),
      viewers: faker.helpers.arrayElements(users.map(u => u.id), { min: 0, max: 15 }),
      expiresAt: expiresAt.toISOString(),
      createdAt: createdAt.toISOString(),
    };
  }).filter(story => new Date(story.expiresAt) > now) // Only return non-expired stories
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}


// Generate Groups
export function generateGroups(count: number, users: User[]): Group[] {
  return Array.from({ length: count }, () => {
    const memberCount = faker.number.int({ min: 3, max: Math.min(20, users.length) });
    const memberUsers = faker.helpers.arrayElements(users, memberCount);
    
    const members: { userId: string; role: 'admin' | 'moderator' | 'member' }[] = memberUsers.map((user, index) => ({
      userId: user.id,
      role: index === 0 ? 'admin' as const : faker.helpers.arrayElement(['moderator', 'member', 'member', 'member'] as const),
    }));

    return {
      id: faker.string.uuid(),
      name: faker.company.name() + ' ' + faker.helpers.arrayElement(['Community', 'Group', 'Club', 'Network', 'Hub']),
      description: faker.lorem.paragraph(),
      coverPhoto: faker.image.urlPicsumPhotos({ width: 1200, height: 400 }),
      privacy: faker.helpers.arrayElement(['public', 'private'] as const),
      members,
      createdAt: faker.date.past({ years: 2 }).toISOString(),
    };
  });
}

// Generate Friend Requests
export function generateFriendRequests(count: number, users: User[], existingFriendships: Friendship[]): FriendRequest[] {
  const requests: FriendRequest[] = [];
  const existingPairs = new Set(existingFriendships.map(f => `${f.userId}-${f.friendId}`));
  
  for (let i = 0; i < count; i++) {
    const sender = faker.helpers.arrayElement(users);
    const receiver = faker.helpers.arrayElement(users.filter(u => u.id !== sender.id));
    
    const pairKey1 = `${sender.id}-${receiver.id}`;
    const pairKey2 = `${receiver.id}-${sender.id}`;
    
    // Skip if already friends or request already exists
    if (existingPairs.has(pairKey1) || existingPairs.has(pairKey2)) {
      continue;
    }
    
    requests.push({
      id: faker.string.uuid(),
      senderId: sender.id,
      receiverId: receiver.id,
      status: faker.helpers.arrayElement(['pending', 'pending', 'pending', 'accepted', 'declined'] as const),
      createdAt: faker.date.recent({ days: 30 }).toISOString(),
    });
    
    existingPairs.add(pairKey1);
  }
  
  return requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}


// Generate Friendships
export function generateFriendships(users: User[], friendshipsPerUser: number): Friendship[] {
  const friendships: Friendship[] = [];
  const existingPairs = new Set<string>();
  
  for (const user of users) {
    const potentialFriends = users.filter(u => u.id !== user.id);
    const friendCount = Math.min(friendshipsPerUser, potentialFriends.length);
    const friends = faker.helpers.arrayElements(potentialFriends, friendCount);
    
    for (const friend of friends) {
      const pairKey1 = `${user.id}-${friend.id}`;
      const pairKey2 = `${friend.id}-${user.id}`;
      
      if (!existingPairs.has(pairKey1) && !existingPairs.has(pairKey2)) {
        friendships.push({ userId: user.id, friendId: friend.id });
        existingPairs.add(pairKey1);
        existingPairs.add(pairKey2);
      }
    }
  }
  
  return friendships;
}

// Generate complete mock database
export function generateMockDatabase(): import('../types').MockDatabase {
  const users = generateUsers(20);
  const friendships = generateFriendships(users, 8);
  const posts = generatePosts(50, users);
  const comments = generateComments(100, posts, users);
  const { conversations, messages } = generateConversationsAndMessages(users, 15, 20);
  const notifications = generateNotifications(50, users, posts);
  const stories = generateStories(15, users);
  const groups = generateGroups(10, users);
  const friendRequests = generateFriendRequests(15, users, friendships);

  return {
    users,
    posts,
    comments,
    conversations,
    messages,
    notifications,
    stories,
    groups,
    friendRequests,
    friendships,
  };
}
