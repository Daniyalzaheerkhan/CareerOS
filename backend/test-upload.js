const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const path = require('path');

(async () => {
  try {
    // 1. Register a dummy user to get a real token
    console.log('Registering user...');
    const regRes = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Testy',
      email: `testy${Date.now()}@example.com`,
      password: 'password123'
    });
    const token = regRes.data.token;
    console.log('Token acquired:', token);

    // 2. Create a very basic valid PDF
    // Actually pdf-parse fails if it's not a real PDF.
    // I will use an existing PDF if one exists, or create a minimal valid PDF manually.
    const minimalPdfBase64 = "JVBERi0xLjcKCjEgMCBvYmogICUgZW50cnkgcG9pbnQKPDwKICAvVHlwZSAvQ2F0YWxvZwogIC9QYWdlcyAyIDAgUgo+PgplbmRvYmoKCjIgMCBvYmoKPDwKICAvVHlwZSAvUGFnZXMKICAvTWVkaWFCb3ggWyAwIDAgMjAwIDIwMCBdCiAgL0NvdW50IDEKICAvS2lkcyBbIDMgMCBSIF0KPj4KZW5kb2JqCgozIDAgb2JqCjw8CiAgL1R5cGUgL1BhZ2UKICAvUGFyZW50IDIgMCBSCiAgL1Jlc291cmNlcyA8PAogICAgL0ZvbnQgPDwKICAgICAgL0YxIDQgMCBSCj4+Cj4+CiAgL0NvbnRlbnRzIDUgMCBSCj4+CmVuZG9iagoKNCAwIG9iago8PAogIC9UeXBlIC9Gb250CiAgL1N1YnR5cGUgL1R5cGUxCiAgL0Jhc2VGb250IC9UaW1lcy1Sb21hbgo+PgplbmRvYmoKCjUgMCBvYmoKPDwgL0xlbmd0aCA0NCA+PgpzdHJlYW0KQlQKMDAlMjAwJTIwMEQlMjAwJTIwMEQlMjlDClRNCi9GMSAxMiBUZgpUago4MCA1MCBUZAooSGVsbG8gV29ybGQpIFRqCkVUCmVuZHN0cmVhbQplbmRvYmoKCnhyZWYKMCA2CjAwMDAwMDAwMDAgNjUzNTMgZiAKMDAwMDAwMDEwIDEwMDAwIG4gCjAwMDAwMDAwNjkgMTAwMDAgbiAKMDAwMDAwMDE2MyAxMDAwMCBuIAowMDAwMDAwMjcyIDEwMDAwIG4gCjAwMDAwMDAzNTggMTAwMDAgbiAKdHJhaWxlcgo8PAogIC9TaXplIDYKICAvUm9vdCAxIDAgUgo+PgpzdGFydHhyZWYKNDc0CiUlRU9GCg==";
    fs.writeFileSync('dummy.pdf', Buffer.from(minimalPdfBase64, 'base64'));

    // 3. Upload
    const form = new FormData();
    form.append('resume', fs.createReadStream('dummy.pdf'));

    console.log('Uploading...');
    const res = await axios.post('http://localhost:5000/api/resume/upload', form, {
      headers: {
        ...form.getHeaders(),
        Authorization: `Bearer ${token}`
      }
    });

    console.log('Upload success!');
    console.log(JSON.stringify(res.data, null, 2));

  } catch (e) {
    if (e.response) {
      console.error('Upload failed with status', e.response.status);
      console.error(e.response.data);
    } else {
      console.error('Upload failed without response', e.message);
    }
  } finally {
    if (fs.existsSync('dummy.pdf')) fs.unlinkSync('dummy.pdf');
  }
})();
