const http = require('http');
function request(method, path, data) {
  return new Promise((resolve, reject) => {
    const opts = { hostname: 'localhost', port: 5000, path, method, headers: {} };
    let body = null;
    if (data) { body = JSON.stringify(data); opts.headers['Content-Type']='application/json'; opts.headers['Content-Length']=Buffer.byteLength(body); }
    const req = http.request(opts, res => { let d=''; res.on('data',c=>d+=c); res.on('end',()=>{ try{ resolve({ status: res.statusCode, body: JSON.parse(d) }); }catch(e){ resolve({ status: res.statusCode, body: d }); } }); });
    req.on('error', e => reject(e));
    if (body) req.write(body);
    req.end();
  });
}
(async()=>{
  try {
    console.log('UPDATE item 9 -> Quantity 120');
    let r = await request('PUT', '/api/items/9', { Quantity: 120 }); console.log('PUT', r.status, r.body);
    r = await request('GET', '/api/items'); console.log('GET count', r.body.length);
    const updated = r.body.find(x=>x.ItemID===9);
    console.log('Found updated:', updated);
    console.log('DELETE item 9');
    r = await request('DELETE', '/api/items/9'); console.log('DEL', r.status, r.body);
    r = await request('GET', '/api/items'); console.log('GET count after delete', r.body.length);
  } catch(e) { console.error('CRUDE-ERR', e); process.exit(1); }
})();
