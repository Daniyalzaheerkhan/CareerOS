const https = require('https');
const data = JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Hello' }] }] });
const req = https.request('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AQ.Ab8RN6Kx8tXdcfSA8h76NTxrttRR302YfsfWmDq-m4GM6ZBmXg', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
}, res => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => console.log('STATUS:', res.statusCode, 'BODY:', body));
});
req.on('error', e => console.error(e));
req.write(data);
req.end();
