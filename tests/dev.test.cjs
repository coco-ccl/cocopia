const {test}=require('node:test');const assert=require('node:assert/strict');
const {once}=require('node:events');const {createServer,isSameGame}=require('../scripts/dev.cjs');
test('dev server serves game, supports HEAD, blocks hidden/traversal and detects itself',async t=>{
 const server=createServer();server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
 const url=`http://127.0.0.1:${server.address().port}`;
 assert.equal(await isSameGame(url),true);
 const js=await fetch(url+'/src/game.js');assert.match(js.headers.get('Content-Type'),/javascript/);
 assert.equal((await fetch(url+'/',{method:'HEAD'})).status,200);
 assert.equal((await fetch(url+'/.git/config')).status,403);
 assert.equal((await fetch(url+'/..%2Fpackage.json')).status,403);
 assert.equal((await fetch(url+'/missing.html')).status,404);
});
test('starting dev twice reports the running game and exits without a traceback',async t=>{
 const {execFile}=require('node:child_process');const {promisify}=require('node:util');const path=require('node:path');
 const server=createServer();server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
 const {stdout,stderr}=await promisify(execFile)(process.execPath,[path.resolve(__dirname,'../scripts/dev.cjs')],{timeout:5000,env:{...process.env,PORT:String(server.address().port)}});
 assert.match(stdout,/이미 실행 중/);assert.equal(stderr,'');
});
