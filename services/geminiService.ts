import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PhysicsConfig, SimulationMode } from '../types';

const apiKey = process.env.API_KEY || '';

// Fallback configuration if API fails or key is missing
export const DEFAULT_CONFIG: PhysicsConfig = {
  gravityX: 0,
  gravityY: 0,
  friction: 0.95,
  particleCount: 2000,
  speedMin: 1,
  speedMax: 3,
  sizeMin: 1,
  sizeMax: 3,
  colors: ['#00ffff', '#0099ff', '#ffffff', '#112233'],
  mode: SimulationMode.NORMAL,
  mouseInteractionRadius: 150,
  mouseForce: -0.5,
  trailLength: 0.2,
  description: "Default state. Peaceful particles drifting in the void."
};

const physicsSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    gravityX: { type: Type.NUMBER, description: "Horizontal gravity (-1 to 1)" },
    gravityY: { type: Type.NUMBER, description: "Vertical gravity (-1 to 1)" },
    friction: { type: Type.NUMBER, description: "Velocity retention per frame (0.8 to 0.99)" },
    particleCount: { type: Type.INTEGER, description: "Number of particles (500 to 5000)" },
    speedMin: { type: Type.NUMBER, description: "Minimum speed" },
    speedMax: { type: Type.NUMBER, description: "Maximum speed" },
    sizeMin: { type: Type.NUMBER, description: "Minimum particle radius" },
    sizeMax: { type: Type.NUMBER, description: "Maximum particle radius" },
    colors: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Array of hex color strings" 
    },
    mode: { 
      type: Type.STRING, 
      enum: Object.values(SimulationMode),
      description: "The movement behavior logic" 
    },
    mouseInteractionRadius: { type: Type.NUMBER, description: "Radius of mouse influence (50 to 300)" },
    mouseForce: { type: Type.NUMBER, description: "Force exerted by mouse. Positive for attraction, negative for repulsion." },
    trailLength: { type: Type.NUMBER, description: "Trail persistence (0 to 0.9). Higher means longer trails." },
    description: { type: Type.STRING, description: "A poetic, short description of this configuration." }
  },
  required: [
    "gravityX", "gravityY", "friction", "particleCount", "speedMin", 
    "speedMax", "sizeMin", "sizeMax", "colors", "mode", 
    "mouseInteractionRadius", "mouseForce", "trailLength", "description"
  ]
};

export const generatePhysicsConfig = async (prompt: string): Promise<PhysicsConfig> => {
  if (!apiKey) {
    console.warn("No API key found. Returning default config.");
    return DEFAULT_CONFIG;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: `You are a creative physics engine controller. 
        Your goal is to interpret the user's poetic or descriptive prompt and translate it into strict 2D particle physics parameters.
        
        Guidelines:
        - "Fire/Explosion": High speed, low gravity or outward gravity, colors: reds/oranges, mode: EXPLODE.
        - "Water/Rain": High Y gravity, blues, mode: RAIN.
        - "Space/Galaxy": Vortex mode, purples/blacks, trails.
        - "Snow": Gentle Y gravity, white, low speed, mode: SNOW.
        - "Matrix": Green, vertical movement, mode: MATRIX.
        - "Chaos": High speed, random colors, low friction.
        
        Be creative with colors and physics values to match the mood.`,
        responseMimeType: 'application/json',
        responseSchema: physicsSchema
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    
    const config = JSON.parse(text) as PhysicsConfig;
    return config;

  } catch (error) {
    console.error("Error generating config:", error);
    // In a real app, we might throw or return a specific error state
    throw error;
  }
};
