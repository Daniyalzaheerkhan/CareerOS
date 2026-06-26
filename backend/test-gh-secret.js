const axios = require('axios');
axios.post('https://github.com/login/oauth/access_token', {
  client_id: 'Ov23liCmjNxVDeztVQcZ',
  client_secret: 'wrongsecret',
  code: 'dummy'
}, {headers: {Accept: 'application/json'}})
  .then(res => console.log('DATA:', res.data))
  .catch(err => console.log('ERR:', err.response ? err.response.data : err.message));
