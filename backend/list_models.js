const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  try {
    // There is no direct listModels in the main genAI object for older versions, 
    // but we can try to use the fetch API or just try common ones.
    // Actually, in @google/generative-ai, there's no listModels tool.
    
    const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-1.0-pro"];
    for (const m of models) {
      try {
        console.log(`Testing ${m}...`);
        const model = genAI.getGenerativeModel({ model: m });
        const result = await model.generateContent("Hi");
        console.log(`Success with ${m}`);
        return;
      } catch (e) {
        console.log(`Failed ${m}: ${e.message}`);
      }
    }
  } catch (error) {
    console.error("List Models Error:", error);
  }
}

listModels();
