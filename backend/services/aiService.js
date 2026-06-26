const { GoogleGenerativeAI } = require("@google/generative-ai");

class AIService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.modelName = "gemini-2.5-flash";
    this.baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${this.modelName}:generateContent?key=`;
  }

  async _callAPI(prompt, systemInstruction = null) {
    const payload = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.9 }
    };
    if (systemInstruction) {
      payload.systemInstruction = { parts: [{ text: systemInstruction }] };
    }
    
    const res = await fetch(`${this.baseUrl}${this.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    if (!res.ok) {
      const errText = await res.text();
      console.error("AI Generation HTTP Error:", res.status, errText);
      throw new Error(`AI Request failed with status ${res.status}`);
    }
    
    const data = await res.json();
    if (!data.candidates || data.candidates.length === 0) {
      throw new Error("No candidates returned from AI");
    }
    
    return data.candidates[0].content.parts[0].text;
  }

  async generateJson(prompt) {
    try {
      let text = await this._callAPI(prompt + "\n\nCRITICAL: Respond ONLY with a valid JSON object. Do not include any markdown formatting, backticks, or explanatory text.");
      text = text.trim();
      text = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
      return JSON.parse(text);
    } catch (error) {
      console.error("AI Generation Error:", error);
      throw new Error("Failed to generate AI response: " + error.message);
    }
  }

  async generateText(prompt) {
    return this._callAPI(prompt + "\n\nPlease ensure this response is unique and different from previous generations.");
  }

  // Specialized prompt methods
  async parseResume(rawText) {
    const prompt = `
      You are an expert resume parser. Extract the following information from the provided resume text into a structured JSON format.
      Fields MUST include: 
      - fullName, email, phone, location, summary
      - skills (array of strings)
      - experience (array of objects: {jobTitle, company, startDate, endDate, description (array of points)})
      - education (array of objects: {school, degree, startDate, endDate, description})
      - projects (array of objects: {name, description, link, technologies (array)})
      - certifications (array of objects: {name, issuer, date})
      - atsScore (a number 0-100 based on modern resume standards)

      Resume Text:
      ${rawText}
    `;
    return this.generateJson(prompt);
  }

  async matchResumeWithJD(resumeContent, jobDescription) {
    const prompt = `
      As an expert HR Analyst, compare the following resume with the job description.
      
      Resume:
      ${JSON.stringify(resumeContent)}

      Job Description:
      ${jobDescription}

      Return a JSON object with EXACTLY these fields:
      - matchScore (number 0-100)
      - skillsMatched (array of strings)
      - missingSkills (array of strings)
      - strengths (array of strings)
      - weaknesses (array of strings)
      - improvementSuggestions (array of strings)
      - atsCompatibilityScore (number 0-100)
    `;
    return this.generateJson(prompt);
  }
}

module.exports = new AIService();
