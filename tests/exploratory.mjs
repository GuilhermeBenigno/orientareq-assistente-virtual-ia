import { answerQuestion } from '../src/engine.mjs';
import { writeFile } from 'node:fs/promises';
const examples=[
 ['Quero saber o que o software precisa fazer','answered','REQ-01'],
 ['Uma aplicação deve responder a consultas em quanto tempo?','answered','REQ-02'],
 ['Quais técnicas ajudam a descobrir o que o cliente precisa?','answered','REQ-04'],
 ['Como saber quem é afetado por um projeto?','answered','REQ-05'],
 ['Como estabelecer condições para aceitar uma entrega?','answered','REQ-06'],
 ['Como associar histórias, requisitos e testes?','answered','REQ-08'],
 ['Como confirmar que foram especificadas as necessidades certas?','answered','REQ-09'],
 ['Como garantir que mudanças não prejudiquem funções anteriores?','answered','TST-03'],
 ['Preciso de uma análise de futebol','out_of_scope',null],
 ['Qual previsão do tempo?','out_of_scope',null],
 ['O que são requisitos vagos?','answered','REQ-10'],
 ['Sistema de empréstimo de livros: como estabelecer regras para acesso autorizado?','answered','SEC-01']
];
const rows=[];
for(const [question,expectedStatus,expectedCard] of examples){
 const r=await answerQuestion({question});
 const actualCard=r.cardIds[0]??null;
 rows.push({question,expectedStatus,expectedCard,actualStatus:r.status,actualCard,passed:r.status===expectedStatus&&actualCard===expectedCard});
}
const summary={total:rows.length,passed:rows.filter(r=>r.passed).length,accuracy:rows.filter(r=>r.passed).length/rows.length,notes:'Conjunto exploratório com formulações livres. O resultado inicial revelou limitações; foi utilizado para melhorar os aliases e a recuperação. Não é um teste independente após o ajuste.'};
await writeFile(new URL('../docs/avaliacao-exploratoria.json',import.meta.url),JSON.stringify({summary,cases:rows},null,2)+'\n');
console.table(rows);console.log(summary);

