import { createTool } from "@mastra/core";
import { z } from "zod";
import { 
  getMemory, 
  updatePreferences, 
  setUserIntent, 
  recordPetsShown, 
  addConversationEntry, 
  getConversationSummary,
  hasSeenPet,
  getUnseenPets
} from "./memory";

// Tool to get conversation memory
export const getMemoryTool = createTool({
  id: "getMemory",
  description: "Get the current conversation memory and context",
  inputSchema: z.object({
    sessionId: z.string().optional().describe("Session ID to get memory for"),
  }),
  outputSchema: z.object({
    memory: z.string(),
    sessionId: z.string(),
    userIntent: z.string(),
    preferences: z.record(z.string()),
    petsShownCount: z.number(),
  }),
  execute: async ({ context }) => {
    const { sessionId } = context;
    const memory = getMemory(sessionId);
    const summary = getConversationSummary(memory.sessionId);
    
    return {
      memory: summary,
      sessionId: memory.sessionId,
      userIntent: memory.userIntent,
      preferences: memory.userPreferences,
      petsShownCount: memory.petsShown.length,
    };
  },
});

// Tool to update user preferences
export const updatePreferencesTool = createTool({
  id: "updatePreferences",
  description: "Update user preferences in memory",
  inputSchema: z.object({
    sessionId: z.string().optional().describe("Session ID"),
    species: z.enum(["dog", "cat", "both"]).optional().describe("Preferred species"),
    age: z.string().optional().describe("Preferred age"),
    gender: z.string().optional().describe("Preferred gender"),
    size: z.string().optional().describe("Preferred size"),
    temperament: z.string().optional().describe("Preferred temperament"),
    location: z.string().optional().describe("Location"),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    message: z.string(),
    sessionId: z.string(),
  }),
  execute: async ({ context }) => {
    const { sessionId, ...preferences } = context;
    const memory = getMemory(sessionId);
    
    // Filter out undefined values
    const validPreferences = Object.fromEntries(
      Object.entries(preferences).filter(([_, value]) => value !== undefined)
    );
    
    updatePreferences(memory.sessionId, validPreferences);
    
    return {
      success: true,
      message: `Updated preferences: ${Object.keys(validPreferences).join(', ')}`,
      sessionId: memory.sessionId,
    };
  },
});

// Tool to set user intent
export const setIntentTool = createTool({
  id: "setIntent",
  description: "Set the user's intent (adopt or rehome)",
  inputSchema: z.object({
    sessionId: z.string().optional().describe("Session ID"),
    intent: z.enum(["adopt", "rehome", "unknown"]).describe("User intent"),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    message: z.string(),
    sessionId: z.string(),
  }),
  execute: async ({ context }) => {
    const { sessionId, intent } = context;
    const memory = getMemory(sessionId);
    
    setUserIntent(memory.sessionId, intent);
    
    return {
      success: true,
      message: `User intent set to: ${intent}`,
      sessionId: memory.sessionId,
    };
  },
});

// Tool to record conversation
export const recordConversationTool = createTool({
  id: "recordConversation",
  description: "Record a conversation entry in memory",
  inputSchema: z.object({
    sessionId: z.string().optional().describe("Session ID"),
    userMessage: z.string().describe("What the user said"),
    agentResponse: z.string().describe("How the agent responded"),
    context: z.string().describe("Context of the conversation"),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    message: z.string(),
    sessionId: z.string(),
  }),
  execute: async ({ context }) => {
    const { sessionId, userMessage, agentResponse, context: conversationContext } = context;
    const memory = getMemory(sessionId);
    
    addConversationEntry(memory.sessionId, userMessage, agentResponse, conversationContext);
    
    return {
      success: true,
      message: "Conversation recorded in memory",
      sessionId: memory.sessionId,
    };
  },
});

// Tool to record pets shown
export const recordPetsShownTool = createTool({
  id: "recordPetsShown",
  description: "Record which pets were shown to the user",
  inputSchema: z.object({
    sessionId: z.string().optional().describe("Session ID"),
    pets: z.array(z.object({
      id: z.string().describe("Pet ID"),
      name: z.string().describe("Pet name"),
      species: z.string().describe("Pet species"),
    })).describe("List of pets shown"),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    message: z.string(),
    sessionId: z.string(),
    newPetsCount: z.number(),
  }),
  execute: async ({ context }) => {
    const { sessionId, pets } = context;
    const memory = getMemory(sessionId);
    
    // Filter out pets already shown
    const unseenPets = getUnseenPets(memory.sessionId, pets);
    
    if (unseenPets.length > 0) {
      recordPetsShown(memory.sessionId, unseenPets);
    }
    
    return {
      success: true,
      message: `Recorded ${unseenPets.length} new pets shown`,
      sessionId: memory.sessionId,
      newPetsCount: unseenPets.length,
    };
  },
});

// Tool to check if pet was already shown
export const checkPetShownTool = createTool({
  id: "checkPetShown",
  description: "Check if a specific pet was already shown to the user",
  inputSchema: z.object({
    sessionId: z.string().optional().describe("Session ID"),
    petId: z.string().describe("Pet ID to check"),
  }),
  outputSchema: z.object({
    alreadyShown: z.boolean(),
    message: z.string(),
    sessionId: z.string(),
  }),
  execute: async ({ context }) => {
    const { sessionId, petId } = context;
    const memory = getMemory(sessionId);
    
    const alreadyShown = hasSeenPet(memory.sessionId, petId);
    
    return {
      alreadyShown,
      message: alreadyShown ? "Pet was already shown" : "Pet not shown before",
      sessionId: memory.sessionId,
    };
  },
});

// Tool to get unseen pets from a list
export const getUnseenPetsTool = createTool({
  id: "getUnseenPets",
  description: "Filter out pets that were already shown to the user",
  inputSchema: z.object({
    sessionId: z.string().optional().describe("Session ID"),
    pets: z.array(z.object({
      id: z.string().describe("Pet ID"),
      name: z.string().describe("Pet name"),
      species: z.string().describe("Pet species"),
    })).describe("List of pets to filter"),
  }),
  outputSchema: z.object({
    unseenPets: z.array(z.object({
      id: z.string(),
      name: z.string(),
      species: z.string(),
    })),
    totalPets: z.number(),
    unseenCount: z.number(),
    sessionId: z.string(),
  }),
  execute: async ({ context }) => {
    const { sessionId, pets } = context;
    const memory = getMemory(sessionId);
    
    const unseenPets = getUnseenPets(memory.sessionId, pets);
    
    return {
      unseenPets,
      totalPets: pets.length,
      unseenCount: unseenPets.length,
      sessionId: memory.sessionId,
    };
  },
});
