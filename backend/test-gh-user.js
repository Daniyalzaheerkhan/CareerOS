const axios = require('axios');
axios.get('https://api.github.com/user', {
  headers: {
    Authorization: 'Bearer gho_fakeToken1234567890',
  }
})
  .then(res => console.log('DATA:', res.data))
  .catch(err => console.log('ERR:', err.response ? err.response.data : err.message));
