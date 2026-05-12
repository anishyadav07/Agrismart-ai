import { api } from "./api";

export async function askAI(question) {

  try {

    const response = await api.post("/ai-chat", {
      message: question,
    });

    return response.data.reply;

  } catch (error) {

    console.error("AI service error:", error);

    return "AI service temporarily unavailable.";
  }
}
