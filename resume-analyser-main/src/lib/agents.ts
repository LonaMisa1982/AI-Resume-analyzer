import { ai, MODELS } from "./gemini";
import { Type } from "@google/genai";

export interface ResumeData {
  personalInfo: {
    name: string;
    email: string;
    location: string;
    gender?: string;
  };
  skills: {
    name: string;
    lastUsedYear: number;
    proficiency: string;
  }[];
  experience: {
    title: string;
    company: string;
    startDate: string;
    endDate: string;
    description: string;
  }[];
  education: {
    degree: string;
    institution: string;
    graduationYear: number;
  }[];
}

export interface MatchResult {
  score: number;
  semanticAnalysis: string;
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  recommendations: {
    courses?: string[];
    interviewQuestions?: string[];
  };
  alternativeRoles: string[];
  keywords: {
    found: string[];
    missing: string[];
  };
  skillGap: {
    category: string;
    candidateScore: number;
    requiredScore: number;
  }[];
  proTips: string[];
}

// Agent 1: The Fact Extractor
export async function extractResumeData(base64Data: string, mimeType: string): Promise<ResumeData> {
  const response = await ai.models.generateContent({
    model: MODELS.FLASH,
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: "Extract all relevant information from this resume into a structured JSON format. Include personal info, skills (with the year they were last used based on the experience section), experience (with dates), and education.",
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          personalInfo: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              email: { type: Type.STRING },
              location: { type: Type.STRING },
              gender: { type: Type.STRING },
            },
            required: ["name", "email"],
          },
          skills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                lastUsedYear: { type: Type.NUMBER },
                proficiency: { type: Type.STRING },
              },
            },
          },
          experience: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                company: { type: Type.STRING },
                startDate: { type: Type.STRING },
                endDate: { type: Type.STRING },
                description: { type: Type.STRING },
              },
            },
          },
          education: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                degree: { type: Type.STRING },
                institution: { type: Type.STRING },
                graduationYear: { type: Type.NUMBER },
              },
            },
          },
        },
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

// Combined Multimodal Analysis for Speed
export async function analyzeResumeMultimodal(base64Data: string, mimeType: string, jobDescription: string): Promise<{ data: ResumeData, result: MatchResult }> {
  const currentYear = new Date().getFullYear();
  
  const response = await ai.models.generateContent({
    model: MODELS.FLASH,
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: `
              Act as a multi-agent system (Fact Extractor, Matcher, Career Strategist, Role Explorer).
              
              Job Description: ${jobDescription}
              Current Year: ${currentYear}
              
              Tasks:
              1. (Fact Extractor): Extract structured data from the resume (PII, skills, experience, education).
              2. (Matcher): Compare resume against JD using semantic matching.
                 - Identify "Found Keywords" and "Missing Keywords".
                 - Generate a "Skill Gap" breakdown across 5 categories (Technical, Leadership, Communication, Problem Solving, Domain Knowledge).
                 - Apply Recency Weighting: Skills used >= ${currentYear - 2} are weighted 1.5x.
              3. (Career Strategist): 
                 - Perform SWOT Analysis.
                 - Suggest 3 specific courses for "Missing Keywords".
                 - If match score >= 70, generate 5 custom interview questions.
                 - Provide 3 "Pro Tips" for resume improvement.
              4. (Role Explorer): Suggest 3 alternative job roles if match is low.
              
              Return a structured JSON containing both the extracted 'data' and the analysis 'result'.
            `,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          data: {
            type: Type.OBJECT,
            properties: {
              personalInfo: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  email: { type: Type.STRING },
                  location: { type: Type.STRING },
                  gender: { type: Type.STRING },
                },
                required: ["name", "email"],
              },
              skills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    lastUsedYear: { type: Type.NUMBER },
                    proficiency: { type: Type.STRING },
                  },
                },
              },
              experience: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    company: { type: Type.STRING },
                    startDate: { type: Type.STRING },
                    endDate: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                },
              },
              education: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    degree: { type: Type.STRING },
                    institution: { type: Type.STRING },
                    graduationYear: { type: Type.NUMBER },
                  },
                },
              },
            },
          },
          result: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              semanticAnalysis: { type: Type.STRING },
              swot: {
                type: Type.OBJECT,
                properties: {
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                  opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                  threats: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
              },
              recommendations: {
                type: Type.OBJECT,
                properties: {
                  courses: { type: Type.ARRAY, items: { type: Type.STRING } },
                  interviewQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
              },
              alternativeRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
              keywords: {
                type: Type.OBJECT,
                properties: {
                  found: { type: Type.ARRAY, items: { type: Type.STRING } },
                  missing: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
              },
              skillGap: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {                  
                    category: { type: Type.STRING },
                    candidateScore: { type: Type.NUMBER },
                    requiredScore: { type: Type.NUMBER },
                  },
                },
              },
              proTips: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
      },
    },
  });

  return JSON.parse(response.text || "{}");
}
