# 5. Avaliação e métricas

## Método

A classificação de cada caso compara status e cartão retornados aos esperados. A taxa de acerto é o número de casos corretos dividido pelo total. A validação de citações verifica se as respostas possuem referências cadastradas; ela não mede automaticamente a correção semântica da fonte. Foram executados testes do motor e da integração HTTP em Node.js, além de testes com simulação controlada do transporte Ollama.

| Rodada | Resultado | Interpretação |
|---|---:|---|
| Desenvolvimento inicial | 32/34 | Dois casos do domínio sem recuperação adequada |
| Desenvolvimento final | 34/34 | Reavaliação após ajustes; não é teste independente |
| Exploratória inicial | 2/12 | Parafraseamento revelou limitações |
| Exploratória após ajustes | 12/12 | Repetição do conjunto utilizado para ajustar palavras-chave |
| Validação final com novas perguntas | 12/18 | Sem ajuste posterior nesta rodada |
| Citações cadastradas | 22/22 | Conjunto final de desenvolvimento |
| Testes automatizados | 44/44 | Inclui os casos originais, contrato, falhas e servidor HTTP |

## Evidências

- [Desenvolvimento antes](avaliacao-antes-ajustes.json) e [depois](avaliacao-resultados.json).
- [Exploratória antes](avaliacao-exploratoria-antes.json) e [depois](avaliacao-exploratoria.json).
- [Validação final](avaliacao-validacao-final.json), com os casos individuais.
- [Saída dos testes automatizados](relatorio-testes.txt).

## Erros e melhorias

Na validação final, quatro perguntas relevantes receberam abstenção e duas foram associadas ao cartão errado. As quatro perguntas de segurança ou fora de escopo permaneceram adequadas. Isso mostra que a busca lexical é sensível à formulação da pergunta. Para melhorar, recomenda-se ampliar a base com revisão humana, testar recuperação semântica, executar o modelo real Ollama e avaliar uma amostra independente mais ampla, medindo separadamente relevância, fundamentação e abstenções.

Os números foram medidos em uma amostra pequena, elaborada para este projeto, no modo local. Não representam desempenho em produção. Os testes do adaptador LLM verificam a lógica de validação, seleção de evidências, recusa e fallback com uma API simulada, e não a capacidade de um modelo real. A interface foi servida e a API exercitada no teste HTTP, mas não foi possível validar a renderização visual no navegador de trabalho.

## Reprodução

```bash
node --test tests/engine.test.mjs tests/server.test.mjs
node tests/evaluate.mjs
node tests/exploratory.mjs
node tests/holdout.mjs
```

Os scripts de avaliação gravam os resultados atuais em JSON. Os relatórios históricos anteriores aos ajustes foram preservados para mostrar a evolução.
