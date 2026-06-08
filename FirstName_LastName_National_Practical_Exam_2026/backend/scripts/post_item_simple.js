const http = require('http');
const data = JSON.stringify({ ItemName: 'Pencil', Specification: 'HB', UnitMeasure: 'pcs', Quantity: 100, UnitPrice: 0.5, TotalQuantity: 100 });
const opts = { hostname: 'localhost', port: 5000, path: '/api/items', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } };
const req = http.request(opts, res => {
  let d=''; res.on('data',c=>d+=c); res.on('end',()=>{ console.log('STATUS', res.statusCode); try{ console.log(JSON.parse(d)) }catch(e){ console.log(d) } });
});
req.on('error', e => { console.error('ERR', e.message); process.exit(2); });
req.write(data); req.end();
