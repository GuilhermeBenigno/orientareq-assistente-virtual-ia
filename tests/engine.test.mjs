import test from 'node:test';
import assert from 'node:assert/strict';
import { knowledge, answerQuestion, ollamaPlan } from '../src/engine.mjs';
import { readFile } from 'node:fs/promises';
const cases=JSON.parse((await readFile(new URL('./cases.json',import.meta.url),'utf8')).replace(/^\uFEFF/,''));
for(const c of cases)test(c.id+' '+c.question,async()=>{
  const r=await answerQuestion({question:c.question,lastCardId:c.lastCardId});
  assert.equal(r.status,c.expectedStatus);
  assert.equal(r.cardIds[0]??null,c.expectedCard);
  if(r.status==='answered'){
    const card=knowledge.cards.find(x=>x.id===r.cardIds[0]);
    assert.equal(r.answer,card.answer);
    assert.equal(r.sources.length,card.sourceIds.length);
    assert.deepEqual(r.sources.map(s=>s.id),card.sourceIds);
  }else assert.equal(r.sources.length,0);
});

const mock=(plan)=>async()=>({ok:true,json:async()=>({message:{content:JSON.stringify(plan)}})});
test('adaptador Ollama aceita plano estruturado e renderiza evidência',async()=>{
  const r=await answerQuestion({question:'O que é rastreabilidade?'},{aiMode:'ollama',fetchImpl:mock({cardId:'REQ-08',view:'next'})});
  assert.equal(r.mode,'ollama');assert.equal(r.cardIds[0],'REQ-08');assert.equal(r.example,null);assert.ok(r.next);
});
test('adaptador não permite um cartão inventado',async()=>{
  const r=await answerQuestion({question:'O que é rastreabilidade?'},{aiMode:'ollama',fetchImpl:mock({cardId:'FAKE',view:'complete'})});
  assert.equal(r.mode,'local_fallback');assert.equal(r.cardIds[0],'REQ-08');
});
test('adaptador não permite texto livre ou campos não autorizados',async()=>{
  const r=await answerQuestion({question:'O que é rastreabilidade?'},{aiMode:'ollama',fetchImpl:mock({cardId:'REQ-08',view:'complete',invented:'Fonte fictícia'})});
  assert.equal(r.mode,'local_fallback');assert.ok(!r.answer.includes('Fonte fictícia'));
});
test('falha de conexão preserva resposta da base',async()=>{
  const r=await answerQuestion({question:'O que é rastreabilidade?'},{aiMode:'ollama',fetchImpl:async()=>{throw Error('offline')}});
  assert.equal(r.mode,'local_fallback');assert.equal(r.status,'answered');
});
test('LLM pode abster-se quando não possui evidência',async()=>{
  const r=await answerQuestion({question:'O que é rastreabilidade?'},{aiMode:'ollama',fetchImpl:mock({cardId:'NONE',view:'complete'})});
  assert.equal(r.status,'out_of_scope');assert.equal(r.sources.length,0);
});
test('dados privados nunca chegam ao LLM',async()=>{
  let called=false;
  const r=await answerQuestion({question:'meu email é aluno@example.com'},{aiMode:'ollama',fetchImpl:async()=>{called=true;throw Error('not allowed')}});
  assert.equal(r.status,'private');assert.equal(called,false);
});
test('requisição Ollama usa prompt de sistema, schema e loopback',async()=>{
  let request;
  const card=knowledge.cards.find(c=>c.id==='REQ-08');
  await ollamaPlan({question:'Rastreabilidade?',candidates:[card],fetchImpl:async(url,options)=>{
    request={url:url.href,body:JSON.parse(options.body)};
    return {ok:true,json:async()=>({message:{content:'{"cardId":"REQ-08","view":"complete"}'}})};
  }});
  assert.equal(request.url,'http://127.0.0.1:11434/api/chat');
  assert.equal(request.body.stream,false);
  assert.equal(request.body.messages[0].role,'system');
  assert.ok(request.body.format.properties.cardId.enum.includes('REQ-08'));
});
test('endpoints externos são recusados',async()=>{
  await assert.rejects(ollamaPlan({question:'x',candidates:[],endpoint:'https://example.com/api/chat'}));
});
test('LLM pode escolher uma evidência para paráfrase sem correspondência lexical',async()=>{
  const r=await answerQuestion({question:'Como confirmar que acertamos a necessidade?'},{aiMode:'ollama',fetchImpl:mock({cardId:'REQ-09',view:'complete'})});
  assert.equal(r.mode,'ollama');assert.equal(r.cardIds[0],'REQ-09');
});

