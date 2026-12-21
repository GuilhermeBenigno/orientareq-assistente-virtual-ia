const $ = id=>document.getElementById(id);
const messages=$('messages'), form=$('chat-form'), question=$('question'), send=$('send');
const evidence=$('evidence-list'), statusMode=$('mode'), topicNav=$('topics');
let lastCardId=null, busy=false;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
function sourceLink(s,full=false){
  const a=el('a',full?'ref':'source-chip');
  try{
    const url=new URL(s.url);
    if(url.protocol!=='https:') return el('span','source-chip',s.id);
    a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';
  }catch{return el('span','source-chip',s.id);}
  if(full){a.append(el('div','ref-id',s.id),el('strong',null,s.title),el('p',null,s.reason));}
  else a.textContent=s.id+' · '+s.title.split(' — ')[0];
  return a;
}
function assistant(result,initial=false){
  const container=el('article','message assistant');
  const body=el('div','message-body');body.append(el('div','message-label','OrientaReq'));
  const bubble=el('div','bubble');
  if(result.title)bubble.append(el('h3',null,result.title));
  bubble.append(el('p',null,result.answer));
  for(const [label,value] of [['Exemplo fictício',result.example],['Próximo passo',result.next]]){
    if(value){const block=el('div','answer-section');block.append(el('strong',null,label),el('p',null,value));bubble.append(block);}
  }
  if(result.sources?.length){const refs=el('div','source-line');for(const s of result.sources)refs.append(sourceLink(s));bubble.append(refs);}
  if(result.mode==='local_fallback'){const block=el('div','answer-section');block.append(el('strong',null,'Modo local'),el('p',null,'O modelo Ollama não respondeu; a resposta foi recuperada da base.'));bubble.append(block);}
  if(initial){
    const quick=el('div','quick-grid');
    for(const q of ['Qual a diferença entre RF e RNF?','O que é um critério de aceitação?','Como funciona a rastreabilidade?','O que é teste de regressão?']){
      const btn=el('button',null,q);btn.type='button';btn.append(el('span',null,'↗'));
      btn.addEventListener('click',()=>ask(q));quick.append(btn);
    }
    bubble.append(quick);
  }
  body.append(bubble);container.append(el('div','message-avatar','OR'),body);messages.append(container);
  messages.scrollTop=messages.scrollHeight;
}
function userMessage(text){
  const container=el('article','message user'),body=el('div','message-body');
  body.append(el('div','message-label','Você'),el('div','bubble',text));container.append(body);messages.append(container);
}
function updateEvidence(sources){
  evidence.replaceChildren();
  if(!sources?.length){
    const empty=el('div','empty-evidence');empty.append(el('strong',null,'Sem evidência para esta resposta.'),el('p',null,'O agente não atribui fontes quando não encontra informação suficiente.'));evidence.append(empty);
  } else for(const s of sources)evidence.append(sourceLink(s,true));
}
function reset(){
  if(busy)return;
  messages.replaceChildren();lastCardId=null;
  assistant({answer:'Olá! Posso ajudar você a transformar necessidades em requisitos claros e verificáveis, com exemplos práticos e fontes da base. O que gostaria de estudar?'},true);
  evidence.replaceChildren();const empty=el('div','empty-evidence');empty.append(el('strong',null,'Suas fontes aparecem aqui.'),el('p',null,'Faça uma pergunta para consultar informações da base.'));evidence.append(empty);
  question.focus();
}
async function ask(text){
  const clean=String(text??'').trim();
  if(!clean||busy)return;
  busy=true;send.disabled=true;question.disabled=true;question.value='';
  userMessage(clean);const pending=el('div','message pending');pending.append(el('div','message-avatar','OR'),el('div','bubble','Consultando a base…'));messages.append(pending);messages.scrollTop=messages.scrollHeight;
  try{
    const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:clean,lastCardId})});
    if(!response.ok)throw Error('Falha na solicitação');
    const result=await response.json();pending.remove();assistant(result);updateEvidence(result.sources);
    if(result.cardIds?.length)lastCardId=result.cardIds[0];
    else if(['out_of_scope','refused','private'].includes(result.status))lastCardId=null;
  }catch{pending.remove();assistant({answer:'Não foi possível conectar ao servidor. Confira se o OrientaReq está em execução e tente novamente.'});updateEvidence([]);}
  finally{busy=false;send.disabled=false;question.disabled=false;question.focus();}
}
form.addEventListener('submit',event=>{event.preventDefault();ask(question.value);});
question.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask(question.value);}});
$('clear').addEventListener('click',reset);
async function loadInfo(){
  try{
    const r=await fetch('/api/info');if(!r.ok)throw Error('base indisponível');
    const data=await r.json();
    statusMode.replaceChildren(el('i'),document.createTextNode(data.mode==='ollama'?'LLM local configurado':'Modo base local'));
    $('base-count').textContent=data.cards.length+' cartões · '+data.sources.length+' referências';
    for(const topic of [...new Set(data.cards.map(x=>x.topic))]){
      const details=el('details','topic');details.append(el('summary',null,topic));
      for(const card of data.cards.filter(x=>x.topic===topic)){
        const btn=el('button',null,card.title);btn.type='button';btn.addEventListener('click',()=>ask('Explique '+card.title));details.append(btn);
      }
      topicNav.append(details);
    }
    for(const s of data.sources)$('all-sources').append(sourceLink(s,true));
  }catch{statusMode.textContent='Servidor indisponível';$('base-count').textContent='Não foi possível carregar a base.';}
}
reset();loadInfo();

