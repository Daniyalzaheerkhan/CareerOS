const https = require('https');
require('dotenv').config();
https.get('https://generativelanguage.googleapis.com/v1beta/models?key=' + process.env.GEMINI_API_KEY, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      if (json.models) {
        console.log("Available Gemini Models:");
        console.log(json.models.map(m=>m.name).filter(n=>n.includes('gemini')));
      } else {
        console.log("No models field:", json);
      }
    } catch(e) {
      console.log("Parse error:", e.message);
    }
  });
}).on('error', e => console.error(e));
