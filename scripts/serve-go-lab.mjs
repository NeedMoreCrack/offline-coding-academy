import {createServer} from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../.go-lab/site');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.wasm':'application/wasm','.a':'application/octet-stream','.txt':'text/plain; charset=utf-8'};
const port=Number(process.env.OCA_GO_LAB_PORT||5175);
createServer((req,res)=>{try{if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(p==='/')p='/index.html';const f=resolve(root,'.'+p);if(!f.startsWith(root+sep)){res.writeHead(403);return res.end();}const s=statSync(f);if(!s.isFile())throw Error('not file');res.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream','Content-Length':s.size,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')return res.end();const stream=createReadStream(f);stream.on('error',()=>res.destroy());stream.pipe(res);}catch{res.writeHead(404);res.end('Not found. Run node scripts/prepare-go-lab.mjs first.');}}).listen(port,'127.0.0.1',()=>console.log(`Go Lab: http://127.0.0.1:${port}/ (static files only)`));
