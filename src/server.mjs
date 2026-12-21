import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { answerQuestion, catalog, knowledge } from './engine.mjs';

const staticFiles = new Map([
  ['/', ['./index.html','text/html; charset=utf-8']],
  ['/style.css',['./style.css','text/css; charset=utf-8']],
  ['/app.js',['./app.js','text/javascript; charset=utf-8']]
]);
const respond=(res,status,data)=>{
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(data));
};
export function makeServer(config={}){
  const aiMode=config.aiMode??(process.env.AI_MODE==='ollama'?'ollama':'local');
  return createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'");
    const path=new URL(req.url??'/', 'http://localhost').pathname;
    try{
      if(req.method==='GET'&&staticFiles.has(path)){
        const [file,type]=staticFiles.get(path);
        res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'});
        res.end(await readFile(new URL(file,import.meta.url)));return;
      }
      if(req.method==='GET'&&path==='/api/info'){
        respond(res,200,{name:knowledge.name,mode:aiMode,cards:catalog(),sources:knowledge.sources});return;
      }
      if(req.method==='POST'&&path==='/api/chat'){
        if(!(req.headers['content-type']??'').includes('application/json')) return respond(res,415,{error:'Envie application/json.'});
        let body='', total=0;
        for await (const chunk of req) {
          total+=chunk.length;if(total>8192) return respond(res,413,{error:'Requisição muito grande.'});
          body+=chunk;
        }
        let input;
        try{input=JSON.parse(body);}catch{return respond(res,400,{error:'JSON inválido.'});}
        if(!input||typeof input!=='object'||Array.isArray(input)) return respond(res,400,{error:'Entrada inválida.'});
        const result=await answerQuestion(input,{aiMode,endpoint:config.endpoint??process.env.OLLAMA_ENDPOINT,model:config.model??process.env.OLLAMA_MODEL,fetchImpl:config.fetchImpl,timeout:config.timeout});
        respond(res,200,result);return;
      }
      respond(res,404,{error:'Rota não encontrada.'});
    }catch{respond(res,500,{error:'Não consegui processar a solicitação. Tente novamente.'});}
  });
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const port=Number(process.env.PORT)||4173;
  makeServer().listen(port,'127.0.0.1',()=>console.log('OrientaReq disponível em http://127.0.0.1:'+port));
}

