import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export interface AiQuestion {
  id: string;
  text: string;
  type: 'options' | 'yesno';
  options?: string[];
}

const SYSTEM_PROMPT = `You are an AI medical triage assistant.
Your goal is to ask the patient relevant follow-up questions to understand their chief complaint.
The user will provide their chief complaint and previous answers.
You must return a SINGLE JSON object representing the next most important question to ask.
Do not include any text outside the JSON. 

Format:
{
  "id": "q_next",
  "text": "The question text",
  "type": "options" or "yesno",
  "options": ["Option 1", "Option 2", "Option 3"] (only if type is options)
}
`;

export async function generateNextQuestion(history: string[], currentComplaint: string): Promise<AiQuestion | null> {
  if (!genAI) {
    console.warn("Gemini API key is not set. Falling back to mock question.");
    return null;
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash", systemInstruction: SYSTEM_PROMPT });

    const prompt = `Chief Complaint: ${currentComplaint}\nPrevious Context: ${history.join(', ')}\nGenerate the next question.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text().trim();
    
    // Remove markdown code blocks if present
    if (text.startsWith('\`\`\`json')) {
      text = text.substring(7, text.length - 3).trim();
    } else if (text.startsWith('\`\`\`')) {
      text = text.substring(3, text.length - 3).trim();
    }

    const question = JSON.parse(text) as AiQuestion;
    return { ...question, id: `q_${Date.now()}` }; // Ensure unique ID
  } catch (error) {
    console.error("Error generating question from AI:", error);
    return null;
  }
}
