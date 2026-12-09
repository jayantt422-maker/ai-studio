import axios from "axios";

const SARVAM_API_KEY = process.env.NEXT_PUBLIC_SARVAM_API_KEY || process.env.SARVAM_API_KEY;
const BASE_URL = "https://api.sarvam.ai";

export const sarvamApi = axios.create({
  baseURL: BASE_URL,
  headers: {
    "api-subscription-key": SARVAM_API_KEY,
  },
});

export const startDubbing = async (file: File, targetLanguage: string) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("target_language", targetLanguage);
  
  // This is a placeholder for the actual Sarvam Dubbing API endpoint
  // According to the dubbing skill, it's an async create -> upload -> start -> poll pipeline
  const response = await sarvamApi.post("/dubbing", formData);
  return response.data;
};

export const chatWithSarvam = async (prompt: string) => {
  const response = await sarvamApi.post("/v2/chat/completions", {
    model: "sarvam-105b",
    messages: [{ role: "user", content: prompt }],
  });
  return response.data;
};
