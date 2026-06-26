const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }, { apiVersion: 'v1' });
    const result = await model.generateContent("Hello!");
    const response = await result.response;
    console.log("Success with v1:", response.text());
  } catch (error) {
    console.error("Error with v1:", error.message);
    
    try {
      console.log("Trying gemini-1.0-pro...");
      const model = genAI.getGenerativeModel({ model: "gemini-1.0-pro" });
      const result = await model.generateContent("Hello!");
      const response = await result.response;
      console.log("Success with gemini-1.5-flash-latest:", response.text());
    } catch (error2) {
      console.error("Error with gemini-1.5-flash-latest:", error2.message);
    }
  }
}

test();
