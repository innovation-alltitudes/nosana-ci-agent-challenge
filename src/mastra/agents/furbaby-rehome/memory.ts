// Persistent memory system for FurBaby-ReHome agent
interface ConversationMemory {
  sessionId: string;
  userPreferences: {
    species?: 'dog' | 'cat' | 'both';
    age?: string;
    gender?: string;
    size?: string;
    temperament?: string;
    location?: string;
  };
  userIntent: 'adopt' | 'rehome' | 'unknown';
  petsShown: Array<{
    id: string;
    name: string;
    species: string;
    timestamp: number;
  }>;
  conversationHistory: Array<{
    timestamp: number;
    userMessage: string;
    agentResponse: string;
    context: string;
  }>;
  lastInteraction: number;
}

// In-memory storage (in production, use Redis or database)
const memoryStore = new Map<string, ConversationMemory>();

// Generate session ID based on user context
function generateSessionId(userContext: string): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Get or create memory for a session
export function getMemory(sessionId?: string): ConversationMemory {
  if (!sessionId) {
    sessionId = generateSessionId('new_user');
  }
  
  if (!memoryStore.has(sessionId)) {
    memoryStore.set(sessionId, {
      sessionId,
      userPreferences: {},
      userIntent: 'unknown',
      petsShown: [],
      conversationHistory: [],
      lastInteraction: Date.now(),
    });
  }
  
  return memoryStore.get(sessionId)!;
}

// Update user preferences
export function updatePreferences(sessionId: string, preferences: Partial<ConversationMemory['userPreferences']>): void {
  const memory = getMemory(sessionId);
  memory.userPreferences = { ...memory.userPreferences, ...preferences };
  memory.lastInteraction = Date.now();
}

// Set user intent
export function setUserIntent(sessionId: string, intent: 'adopt' | 'rehome' | 'unknown'): void {
  const memory = getMemory(sessionId);
  memory.userIntent = intent;
  memory.lastInteraction = Date.now();
}

// Record pets shown to user
export function recordPetsShown(sessionId: string, pets: Array<{id: string, name: string, species: string}>): void {
  const memory = getMemory(sessionId);
  const timestamp = Date.now();
  
  pets.forEach(pet => {
    // Avoid duplicates
    if (!memory.petsShown.some(p => p.id === pet.id)) {
      memory.petsShown.push({
        ...pet,
        timestamp
      });
    }
  });
  
  memory.lastInteraction = Date.now();
}

// Add conversation entry
export function addConversationEntry(sessionId: string, userMessage: string, agentResponse: string, context: string): void {
  const memory = getMemory(sessionId);
  memory.conversationHistory.push({
    timestamp: Date.now(),
    userMessage,
    agentResponse,
    context
  });
  
  // Keep only last 20 entries to prevent memory bloat
  if (memory.conversationHistory.length > 20) {
    memory.conversationHistory = memory.conversationHistory.slice(-20);
  }
  
  memory.lastInteraction = Date.now();
}

// Get conversation summary
export function getConversationSummary(sessionId: string): string {
  const memory = getMemory(sessionId);
  
  let summary = `CONVERSATION MEMORY SUMMARY:\n`;
  summary += `Session: ${sessionId}\n`;
  summary += `User Intent: ${memory.userIntent}\n`;
  summary += `Last Interaction: ${new Date(memory.lastInteraction).toLocaleString()}\n\n`;
  
  if (Object.keys(memory.userPreferences).length > 0) {
    summary += `USER PREFERENCES:\n`;
    Object.entries(memory.userPreferences).forEach(([key, value]) => {
      if (value) summary += `- ${key}: ${value}\n`;
    });
    summary += `\n`;
  }
  
  if (memory.petsShown.length > 0) {
    summary += `PETS ALREADY SHOWN (${memory.petsShown.length}):\n`;
    memory.petsShown.slice(-5).forEach(pet => {
      summary += `- ${pet.name} (${pet.species})\n`;
    });
    summary += `\n`;
  }
  
  if (memory.conversationHistory.length > 0) {
    summary += `RECENT CONVERSATION:\n`;
    memory.conversationHistory.slice(-3).forEach(entry => {
      summary += `User: ${entry.userMessage}\n`;
      summary += `Agent: ${entry.agentResponse}\n`;
      summary += `Context: ${entry.context}\n\n`;
    });
  }
  
  return summary;
}

// Check if user has seen specific pets
export function hasSeenPet(sessionId: string, petId: string): boolean {
  const memory = getMemory(sessionId);
  return memory.petsShown.some(pet => pet.id === petId);
}

// Get unseen pets from a list
export function getUnseenPets(sessionId: string, pets: Array<{id: string, name: string, species: string}>): Array<{id: string, name: string, species: string}> {
  const memory = getMemory(sessionId);
  const seenIds = new Set(memory.petsShown.map(pet => pet.id));
  return pets.filter(pet => !seenIds.has(pet.id));
}

// Clear old sessions (cleanup)
export function cleanupOldSessions(maxAge: number = 24 * 60 * 60 * 1000): void {
  const now = Date.now();
  for (const [sessionId, memory] of memoryStore.entries()) {
    if (now - memory.lastInteraction > maxAge) {
      memoryStore.delete(sessionId);
    }
  }
}

// Get memory statistics
export function getMemoryStats(): {totalSessions: number, activeSessions: number} {
  const now = Date.now();
  const oneHour = 60 * 60 * 1000;
  
  let activeSessions = 0;
  for (const memory of memoryStore.values()) {
    if (now - memory.lastInteraction < oneHour) {
      activeSessions++;
    }
  }
  
  return {
    totalSessions: memoryStore.size,
    activeSessions
  };
}
