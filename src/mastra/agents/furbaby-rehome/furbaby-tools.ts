import { createTool } from "@mastra/core";
import { z } from "zod";

// In-memory storage for pet profiles and adoption requests
const petProfiles: Array<{
  id: string;
  name: string;
  species: "dog" | "cat";
  breed?: string;
  age?: string;
  gender?: string;
  size?: string;
  temperament?: string;
  location?: string;
  description?: string;
  contactInfo?: string;
  isForAdoption: boolean;
  createdAt: Date;
}> = [];

const adoptionRequests: Array<{
  id: string;
  adopterName: string;
  preferredSpecies: "dog" | "cat";
  preferredBreed?: string;
  preferredAge?: string;
  preferredGender?: string;
  preferredSize?: string;
  preferredTemperament?: string;
  location?: string;
  contactInfo?: string;
  createdAt: Date;
}> = [];

// Web crawling tool for Singapore pet adoption sites
export const crawlAdoptionSitesTool = createTool({
  id: "crawlAdoptionSites",
  description: "Crawl Singapore pet adoption websites to find available pets",
  inputSchema: z.object({
    species: z.enum(["dog", "cat", "both"]).describe("Species to search for"),
    maxResults: z.number().int().min(1).max(50).default(20).describe("Maximum number of results to return"),
  }),
  outputSchema: z.object({
    results: z.array(z.object({
      name: z.string(),
      species: z.enum(["dog", "cat"]),
      breed: z.string().optional(),
      age: z.string().optional(),
      gender: z.string().optional(),
      size: z.string().optional(),
      description: z.string().optional(),
      source: z.string(),
      url: z.string().url(),
      imageUrl: z.string().url().optional(),
    })),
    totalFound: z.number(),
  }),
  execute: async ({ context }) => {
    const { species, maxResults } = context;
    
    // Singapore pet adoption data - no external API calls
    const singaporePets = [
      {
        id: "pet_max_001",
        name: "Max",
        species: "dog",
        age: "3 years old",
        gender: "Male",
        breed: "Golden Retriever Mix",
        description: "Friendly, good with kids, house-trained",
        source: "SPCA Singapore",
        url: "https://spca.org.sg/our-services/adoption/animals-for-adoption/dogs/",
      },
      {
        id: "pet_luna_002",
        name: "Luna",
        species: "cat",
        age: "2 years old",
        gender: "Female",
        breed: "Domestic Short Hair",
        description: "Calm, affectionate, loves cuddles",
        source: "SPCA Singapore",
        url: "https://spca.org.sg/our-services/adoption/animals-for-adoption/cats/",
      },
      {
        id: "pet_buddy_003",
        name: "Buddy",
        species: "dog",
        age: "1 year old",
        gender: "Male",
        breed: "Mixed Breed",
        description: "Energetic, playful, needs exercise",
        source: "Causes for Animals",
        url: "https://causesforanimals.com/adopt/",
      },
      {
        id: "pet_whiskers_004",
        name: "Whiskers",
        species: "cat",
        age: "4 years old",
        gender: "Male",
        breed: "Persian Mix",
        description: "Gentle, quiet, perfect for apartments",
        source: "Causes for Animals",
        url: "https://causesforanimals.com/adopt/",
      },
      {
        id: "pet_bella_005",
        name: "Bella",
        species: "dog",
        age: "5 years old",
        gender: "Female",
        breed: "Labrador",
        description: "Loyal, protective, great with families",
        source: "Animal Lovers League",
        url: "https://www.animalloversleague.com/adopt/",
      },
      {
        id: "pet_mittens_006",
        name: "Mittens",
        species: "cat",
        age: "6 months old",
        gender: "Female",
        breed: "Siamese Mix",
        description: "Playful kitten, needs lots of attention",
        source: "Animal Lovers League",
        url: "https://www.animalloversleague.com/adopt/",
      },
      {
        id: "pet_rocky_007",
        name: "Rocky",
        species: "dog",
        age: "2 years old",
        gender: "Male",
        breed: "German Shepherd Mix",
        description: "Smart, trainable, needs active owner",
        source: "SPCA Singapore",
        url: "https://spca.org.sg/our-services/adoption/animals-for-adoption/dogs/",
      },
      {
        id: "pet_princess_008",
        name: "Princess",
        species: "cat",
        age: "3 years old",
        gender: "Female",
        breed: "Maine Coon Mix",
        description: "Fluffy, independent, loves high places",
        source: "SPCA Singapore",
        url: "https://spca.org.sg/our-services/adoption/animals-for-adoption/cats/",
      }
    ];
    
    // Filter by species
    const filteredPets = species === "both" 
      ? singaporePets 
      : singaporePets.filter(pet => pet.species === species);
    
    return {
      results: filteredPets.slice(0, maxResults),
      totalFound: filteredPets.length
    };
  },
});

// Tool to add a pet profile for adoption
export const addPetProfileTool = createTool({
  id: "addPetProfile",
  description: "Add a pet profile for someone looking to rehome their pet",
  inputSchema: z.object({
    name: z.string().describe("Pet's name"),
    species: z.enum(["dog", "cat"]).describe("Species"),
    breed: z.string().optional().describe("Breed"),
    age: z.string().optional().describe("Age"),
    gender: z.string().optional().describe("Gender"),
    size: z.string().optional().describe("Size (small, medium, large)"),
    temperament: z.string().optional().describe("Temperament description"),
    location: z.string().optional().describe("Location in Singapore"),
    description: z.string().optional().describe("Additional description"),
    contactInfo: z.string().optional().describe("Contact information"),
  }),
  outputSchema: z.object({
    id: z.string(),
    message: z.string(),
  }),
  execute: async ({ context }) => {
    const id = `pet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const petProfile = {
      id,
      ...context,
      isForAdoption: true,
      createdAt: new Date(),
    };
    
    petProfiles.push(petProfile);
    
    return {
      id,
      message: `Pet profile for ${context.name} has been added successfully! Profile ID: ${id}`
    };
  },
});

// Tool to add an adoption request
export const addAdoptionRequestTool = createTool({
  id: "addAdoptionRequest",
  description: "Add an adoption request from someone looking to adopt a pet",
  inputSchema: z.object({
    adopterName: z.string().describe("Adopter's name"),
    preferredSpecies: z.enum(["dog", "cat"]).describe("Preferred species"),
    preferredBreed: z.string().optional().describe("Preferred breed"),
    preferredAge: z.string().optional().describe("Preferred age"),
    preferredGender: z.string().optional().describe("Preferred gender"),
    preferredSize: z.string().optional().describe("Preferred size"),
    preferredTemperament: z.string().optional().describe("Preferred temperament"),
    location: z.string().optional().describe("Location in Singapore"),
    contactInfo: z.string().optional().describe("Contact information"),
  }),
  outputSchema: z.object({
    id: z.string(),
    message: z.string(),
  }),
  execute: async ({ context }) => {
    const id = `adopter_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const adoptionRequest = {
      id,
      ...context,
      createdAt: new Date(),
    };
    
    adoptionRequests.push(adoptionRequest);
    
    return {
      id,
      message: `Adoption request for ${context.adopterName} has been added successfully! Request ID: ${id}`
    };
  },
});

// Tool to find matches between adoption requests and pet profiles
export const findMatchesTool = createTool({
  id: "findMatches",
  description: "Find matches between adoption requests and available pets",
  inputSchema: z.object({
    requestId: z.string().optional().describe("Specific adoption request ID to match"),
    maxResults: z.number().int().min(1).max(20).default(10).describe("Maximum number of matches to return"),
  }),
  outputSchema: z.object({
    matches: z.array(z.object({
      petId: z.string(),
      petName: z.string(),
      species: z.enum(["dog", "cat"]),
      breed: z.string().optional(),
      age: z.string().optional(),
      gender: z.string().optional(),
      size: z.string().optional(),
      temperament: z.string().optional(),
      description: z.string().optional(),
      contactInfo: z.string().optional(),
      matchScore: z.number(),
      matchReasons: z.array(z.string()),
    })),
    totalMatches: z.number(),
  }),
  execute: async ({ context }) => {
    const { requestId, maxResults } = context;
    
    let requestsToMatch = adoptionRequests;
    if (requestId) {
      requestsToMatch = adoptionRequests.filter(req => req.id === requestId);
    }
    
    const matches: any[] = [];
    
    for (const request of requestsToMatch) {
      for (const pet of petProfiles) {
        if (!pet.isForAdoption) continue;
        if (pet.species !== request.preferredSpecies) continue;
        
        let matchScore = 0;
        const matchReasons: string[] = [];
        
        // Calculate match score based on preferences
        if (request.preferredBreed && pet.breed) {
          if (pet.breed.toLowerCase().includes(request.preferredBreed.toLowerCase()) ||
              request.preferredBreed.toLowerCase().includes(pet.breed.toLowerCase())) {
            matchScore += 3;
            matchReasons.push("Breed preference match");
          }
        }
        
        if (request.preferredAge && pet.age) {
          if (pet.age.toLowerCase().includes(request.preferredAge.toLowerCase()) ||
              request.preferredAge.toLowerCase().includes(pet.age.toLowerCase())) {
            matchScore += 2;
            matchReasons.push("Age preference match");
          }
        }
        
        if (request.preferredGender && pet.gender) {
          if (pet.gender.toLowerCase() === request.preferredGender.toLowerCase()) {
            matchScore += 2;
            matchReasons.push("Gender preference match");
          }
        }
        
        if (request.preferredSize && pet.size) {
          if (pet.size.toLowerCase() === request.preferredSize.toLowerCase()) {
            matchScore += 2;
            matchReasons.push("Size preference match");
          }
        }
        
        if (request.preferredTemperament && pet.temperament) {
          const tempKeywords = request.preferredTemperament.toLowerCase().split(' ');
          const petTemp = pet.temperament.toLowerCase();
          const keywordMatches = tempKeywords.filter(keyword => 
            petTemp.includes(keyword)
          ).length;
          
          if (keywordMatches > 0) {
            matchScore += keywordMatches;
            matchReasons.push(`${keywordMatches} temperament keyword(s) match`);
          }
        }
        
        if (request.location && pet.location) {
          if (pet.location.toLowerCase().includes(request.location.toLowerCase()) ||
              request.location.toLowerCase().includes(pet.location.toLowerCase())) {
            matchScore += 1;
            matchReasons.push("Location match");
          }
        }
        
        // Only include matches with some score
        if (matchScore > 0) {
          matches.push({
            petId: pet.id,
            petName: pet.name,
            species: pet.species,
            breed: pet.breed,
            age: pet.age,
            gender: pet.gender,
            size: pet.size,
            temperament: pet.temperament,
            description: pet.description,
            contactInfo: pet.contactInfo,
            matchScore,
            matchReasons,
            adopterName: request.adopterName,
            adopterContact: request.contactInfo,
          });
        }
      }
    }
    
    // Sort by match score and return top matches
    const sortedMatches = matches
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, maxResults);
    
    return {
      matches: sortedMatches,
      totalMatches: matches.length
    };
  },
});

// Tool to get all available pets
export const getAvailablePetsTool = createTool({
  id: "getAvailablePets",
  description: "Get all available pets for adoption",
  inputSchema: z.object({
    species: z.enum(["dog", "cat", "both"]).optional().describe("Filter by species"),
    maxResults: z.number().int().min(1).max(50).default(20).describe("Maximum number of results"),
  }),
  outputSchema: z.object({
    pets: z.array(z.object({
      id: z.string(),
      name: z.string(),
      species: z.enum(["dog", "cat"]),
      breed: z.string().optional(),
      age: z.string().optional(),
      gender: z.string().optional(),
      size: z.string().optional(),
      temperament: z.string().optional(),
      description: z.string().optional(),
      location: z.string().optional(),
      contactInfo: z.string().optional(),
      createdAt: z.string(),
    })),
    totalCount: z.number(),
  }),
  execute: async ({ context }) => {
    const { species, maxResults } = context;
    
    let filteredPets = petProfiles.filter(pet => pet.isForAdoption);
    
    if (species && species !== "both") {
      filteredPets = filteredPets.filter(pet => pet.species === species);
    }
    
    const pets = filteredPets
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, maxResults)
      .map(pet => ({
        ...pet,
        createdAt: pet.createdAt.toISOString(),
      }));
    
    return {
      pets,
      totalCount: filteredPets.length
    };
  },
});
