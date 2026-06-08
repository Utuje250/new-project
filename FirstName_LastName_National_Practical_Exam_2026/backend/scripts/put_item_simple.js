const http = require('http');
const data = JSON.stringify({ Quantity: 120 });
const opts = { hostname: 'localhost', port: 5000, path: '/api/items/9', method: 'PUT', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } };
const req = http.request(opts, res => {
  let d=''; res.on('data',c=>d+=c); res.on('end',()=>{ console.log('STATUS', res.statusCode); try{ console.log(JSON.parse(d)) }catch(e){ console.log(d) } });
});
req.on('error', e => { console.error('ERR', e.message); process.exit(2); });
req.write(data); req.end();
