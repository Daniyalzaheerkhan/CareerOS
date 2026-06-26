require('dotenv').config();
const aiService = require('./services/aiService');

const resumeText = "John Doe\njohndoe@email.com\nSoftware Engineer with 5 years of experience in Node.js and React. Worked at Google as a Software Engineer from 2020 to 2023 working on scalable web apps. Graduated from MIT in 2020 with a BS in Computer Science. Skills: JavaScript, React, Node.js.";

async function run() {
  try {
    const data = await aiService.parseResume(resumeText);
    console.log("Parsed Data:", data);
  } catch (error) {
    console.error("AI test error:", error);
  }
}
run();
