const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const ROOT=path.resolve(__dirname,'..');
function fingerprint(root){return crypto.createHash('sha256').update(fs.realpathSync(root)).digest('hex').slice(0,16);}
function createServer(root=ROOT){
  root=fs.realpathSync(root);
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
  return http.createServer(async(req,res)=>{
    const fail=code=>{res.writeHead(code);res.end();};
    if(!['GET','HEAD'].includes(req.method))return fail(405);
    let name;
    try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{return fail(400);}
    if(name.split(/[\\/]/).some(part=>part.startsWith('.'))||name.includes('\0'))return fail(403);
    try{
      let file=path.resolve(root,'.'+name);
      if((await fs.promises.stat(file)).isDirectory())file=path.join(file,'index.html');
      file=await fs.promises.realpath(file);
      if(!file.startsWith(root+path.sep))return fail(403);
      const stat=await fs.promises.stat(file);if(!stat.isFile())return fail(404);
      res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-cache','X-Starlight-Project':fingerprint(root)});
      if(req.method==='HEAD')return res.end();
      const stream=fs.createReadStream(file);stream.on('error',()=>res.destroy());stream.pipe(res);
    }catch{fail(404);}
  });
}
async function isSameGame(url,root=ROOT){
  try{
    const response=await fetch(url,{signal:AbortSignal.timeout(2000)});
    const id=response.headers.get('X-Starlight-Project');
    const html=await response.text();
    if(id)return id===fingerprint(root);
    // Older V17 Python servers have no project header.
    return html.includes('<title>별빛 마법학교 V')&&html.includes('./src/game.js');
  }catch{return false;}
}
if(require.main===module){
  const port=Number(process.env.PORT||8000);
  if(!Number.isInteger(port)||port<1||port>65535){console.error('PORT는 1~65535 사이의 정수여야 합니다.');process.exitCode=1;}
  else{
    const server=createServer();const url=`http://localhost:${port}`;
    server.on('error',async error=>{
      if(error.code==='EADDRINUSE'){
        if(await isSameGame(`http://127.0.0.1:${port}/`))console.log(`별빛 마법학교 서버가 이미 실행 중입니다.\n${url} 에 접속하세요.`);
        else{console.error(`${port}번 포트를 다른 프로그램이 사용 중입니다.\n다른 포트 사용: PORT=8001 npm run dev\n포트가 달라지면 저장 공간도 달라집니다.`);process.exitCode=1;}
      }else{console.error(error.message);process.exitCode=1;}
    });
    server.listen(port,'127.0.0.1',()=>console.log(`별빛 마법학교\n${url}\n종료: Ctrl+C`));
  }
}
module.exports={createServer,isSameGame};
