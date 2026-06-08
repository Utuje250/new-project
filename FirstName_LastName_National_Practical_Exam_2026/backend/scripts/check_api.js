const http = require('http');
const opts = new URL('http://localhost:5000/api/items');
const req = http.get(opts, res => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    console.log('STATUS', res.statusCode);
    try { console.log(JSON.parse(data)); } catch (e) { console.log(data); }
  });
});
req.on('error', e => { console.error('ERR', e.message); process.exit(2); });
req.end();
