
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('./dist',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png'};
const port=Number(process.env.PORT||4173);
createServer(async (request,response)=>{
  try {
    const url=new URL(request.url,'http://127.0.0.1');
    let name=decodeURIComponent(url.pathname);
    if(name.endsWith('/')) name+='index.html';
    const file=resolve(root,'.'+name);
    if(!file.startsWith(root+sep)||!types[extname(file)]||!(await stat(file)).isFile()) {
      response.writeHead(404).end('Not found');
      return;
    }
    response.writeHead(200,{'Content-Type':types[extname(file)],'X-Content-Type-Options':'nosniff'});
    createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(port,'127.0.0.1',()=>console.log('Serving http://127.0.0.1:'+port));
