const axios = require('axios');
axios.post('https://github.com/login/oauth/access_token', {
  client_id: 'Ov23liCmjNxVDeztVQcZ',
  client_secret: 'afe5cccd1c775b511444c5e973faeae9428d80f3',
  code: 'dummy'
}, {headers: {Accept: 'application/json'}})
  .then(res => console.log('DATA:', res.data))
  .catch(err => console.log('ERR:', err.response ? err.response.data : err.message));
