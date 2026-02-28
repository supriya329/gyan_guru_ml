import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface LessonContent {
  title: string;
  introduction: string;
  core_concepts: string[];
  mathematical_explanation: string;
  python_example: {
    code: string;
    explanation: string;
  };
  flashcards: Array<{ question: string; answer: string }>;
  quiz: {
    mcqs: Array<{ question: string; options: string[]; correct_index: number; explanation: string }>;
    conceptual: Array<{ question: string; answer: string }>;
    debugging: Array<{ code: string; bug: string; fix: string }>;
  };
  visual_aids: {
    introduction: string;
    concepts: string[];
    math: string;
  };
  podcast_script: Array<{ speaker: "Host" | "Guest"; text: string }>;
  audio_summary: string;
}

export const LESSON_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    introduction: { type: Type.STRING },
    core_concepts: { type: Type.ARRAY, items: { type: Type.STRING } },
    mathematical_explanation: { type: Type.STRING },
    python_example: {
      type: Type.OBJECT,
      properties: {
        code: { type: Type.STRING },
        explanation: { type: Type.STRING }
      },
      required: ["code", "explanation"]
    },
    flashcards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          answer: { type: Type.STRING }
        },
        required: ["question", "answer"]
      }
    },
    quiz: {
      type: Type.OBJECT,
      properties: {
        mcqs: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correct_index: { type: Type.NUMBER },
              explanation: { type: Type.STRING }
            },
            required: ["question", "options", "correct_index", "explanation"]
          }
        },
        conceptual: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { type: Type.STRING }
            },
            required: ["question", "answer"]
          }
        },
        debugging: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              code: { type: Type.STRING },
              bug: { type: Type.STRING },
              fix: { type: Type.STRING }
            },
            required: ["code", "bug", "fix"]
          }
        }
      },
      required: ["mcqs", "conceptual", "debugging"]
    },
    visual_aids: {
      type: Type.OBJECT,
      properties: {
        introduction: { type: Type.STRING },
        concepts: { type: Type.ARRAY, items: { type: Type.STRING } },
        math: { type: Type.STRING }
      },
      required: ["introduction", "concepts", "math"]
    },
    podcast_script: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          speaker: { type: Type.STRING, description: "Either 'Host' or 'Guest'" },
          text: { type: Type.STRING }
        },
        required: ["speaker", "text"]
      }
    },
    audio_summary: { type: Type.STRING }
  },
  required: ["title", "introduction", "core_concepts", "mathematical_explanation", "python_example", "flashcards", "quiz", "visual_aids", "podcast_script", "audio_summary"]
};

export async function generateLesson(topic: string, level: string) {
  const levelGuidelines = {
    'Beginner': 'Focus on intuition, analogies, and high-level concepts. Avoid complex mathematical notation. Use simple, well-commented Python code. Explain terms from scratch.',
    'Intermediate': 'Use formal definitions and standard mathematical notation. Cover common algorithms, trade-offs, and practical implementation details using standard libraries like Scikit-Learn.',
    'Advanced': 'Deep dive into theoretical foundations, optimization techniques, and state-of-the-art research. Use rigorous mathematical proofs/derivations. Provide complex, optimized code implementations.'
  };

  const prompt = `Generate a comprehensive Machine Learning lesson on the topic: "${topic}" strictly for a "${level}" level student. 
  
  Level-Specific Guidelines: ${levelGuidelines[level as keyof typeof levelGuidelines]}

  Follow the structured format strictly:
  1. Introduction: Engaging overview tailored to the level.
  2. Core Concepts: Key pillars of the topic.
  3. Mathematical Explanation: Level-appropriate depth.
  4. Python Implementation: High-quality, runnable code.
  5. Flashcards: For active recall.
  6. Quiz: Tricky MCQs that test deep understanding at the specified level.
  7. Visual Aids: Descriptive prompts for educational diagrams (e.g., "A clear, labeled diagram of a neural network architecture with input, hidden, and output layers").
  8. Podcast Script: A lively 4-6 turn dialogue between a 'Host' and an expert 'Guest'.
  9. Audio Summary: A 2-3 sentence overview.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: LESSON_SCHEMA,
    },
  });

  return JSON.parse(response.text) as LessonContent;
}

export async function generateAudioSummary(script: Array<{ speaker: string; text: string }>) {
  try {
    const response = await fetch('/api/tts/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ script })
    });

    if (!response.ok) {
      throw new Error("Failed to generate audio");
    }

    const buffer = await response.arrayBuffer();
    return new Uint8Array(buffer);
  } catch (error) {
    console.error("Failed to generate TTS", error);
    return null;
  }
}

export async function generateImage(prompt: string) {
  try {
    const res = await fetch(`/api/image/generate?prompt=${encodeURIComponent(prompt)}`);
    if (!res.ok) throw new Error("Failed to fetch image");
    const data = await res.json();
    return data.url;
  } catch (error) {
    console.error("Image generation failed", error);
    // Fallback to a placeholder if API fails
    return `https://placehold.co/600x400?text=${encodeURIComponent(prompt)}`;
  }
}
