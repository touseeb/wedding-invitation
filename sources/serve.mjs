// node serve.mjs <folder> <port> : local server with the same short addresses as vercel.json, so /rain is tested as clients see it
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const [dir,port]=process.argv.slice(2),types={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml'};
const to=Object.fromEntries(JSON.parse(fs.readFileSync(path.join(dir,'vercel.json'))).rewrites.map(r=>[r.source,r.destination]));
http.createServer((q,r)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);u=to[u]||(u==='/'?'/index.html':u);const f=path.join(dir,path.normalize(u));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':types[f.split('.').pop()]||'application/octet-stream'});r.end(e?'404':b)})}).listen(+port,'127.0.0.1');
