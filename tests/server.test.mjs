import test from 'node:test';
import assert from 'node:assert/strict';
import { makeServer } from '../src/server.mjs';
test('servidor funciona e fornece aplicação, catálogo e resposta fundamentada',async(t)=>{
  const server=makeServer({aiMode:'local'});
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port;
  const home=await fetch(base);
  assert.equal(home.status,200);assert.match(await home.text(),/OrientaReq/);
  const info=await (await fetch(base+'/api/info')).json();
  assert.equal(info.cards.length,15);assert.equal(info.sources.length,5);
  const result=await (await fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:'O que é teste de regressão?'})})).json();
  assert.equal(result.cardIds[0],'TST-03');assert.equal(result.sources[0].id,'F4');
  const invalid=await fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'});
  assert.equal(invalid.status,400);
  const denied=await fetch(base+'/data/knowledge.json');assert.equal(denied.status,404);
});

