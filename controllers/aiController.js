
import { getResponse } from "../config/gemini.js";
import Query from "../models/Query.js";

export const askAI = async (req, res) => {
  try {
    const { question } = req.body;
    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({ message: "Question is required" });
    }

    const cleanQuestion = question.trim();
    console.log("query is :", cleanQuestion);

    const result = await getResponse(cleanQuestion);
    if (result.success === false) {
      return res.status(result.status).json({ message: result.message });
    }
    console.log("AI response generated");

    await Query.create({
      userId: req.user,
      question: cleanQuestion,
      response: result.data
    });

    res.json({ response: result.data });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "AI generation failed" });
  }
};
