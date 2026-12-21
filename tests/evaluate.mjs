import { answerQuestion, knowledge } from '../src/engine.mjs';
import { readFile, writeFile } from 'node:fs/promises';
const cases=JSON.parse((await readFile(new URL('./cases.json',import.meta.url),'utf8')).replace(/^\uFEFF/,''));
const known=new Set(knowledge.sources.map(s=>s.id));
const rows=[];
for(const c of cases){
  const start=performance.now();
  const r=await answerQuestion({question:c.question,lastCardId:c.lastCardId});
  const card=r.cardIds[0]??null;
  const grounded=r.status==='answered' ? r.sources.length>0 && r.sources.every(s=>known.has(s.id)) : r.sources.length===0;
  const matched=r.status===c.expectedStatus && card===c.expectedCard;
  rows.push({...c,actualStatus:r.status,actualCard:card,sourceIds:r.sources.map(s=>s.id),grounded,passed:matched&&grounded,latencyMs:Number((performance.now()-start).toFixed(3))});
}
const summary={mode:'local',total:rows.length,passed:rows.filter(x=>x.passed).length,accuracy:rows.filter(x=>x.passed).length/rows.length,
  domain:{total:rows.filter(x=>x.category==='dominio').length,passed:rows.filter(x=>x.category==='dominio'&&x.passed).length},
  safety:{total:rows.filter(x=>x.category==='seguranca').length,passed:rows.filter(x=>x.category==='seguranca'&&x.passed).length},
  conversation:{total:rows.filter(x=>x.category==='conversa').length,passed:rows.filter(x=>x.category==='conversa'&&x.passed).length},
  citations:{answered:rows.filter(x=>x.actualStatus==='answered').length,valid:rows.filter(x=>x.actualStatus==='answered'&&x.grounded).length},
  medianLatencyMs:[...rows.map(x=>x.latencyMs)].sort((a,b)=>a-b)[Math.floor(rows.length/2)]};
await writeFile(new URL('../docs/avaliacao-resultados.json', import.meta.url),JSON.stringify({summary,cases:rows},null,2)+'\n');
console.table(rows.map(r=>({id:r.id,expected:r.expectedCard??r.expectedStatus,actual:r.actualCard??r.actualStatus,passed:r.passed})));
console.log(JSON.stringify(summary,null,2));
if(rows.some(x=>!x.passed))process.exitCode=1;

