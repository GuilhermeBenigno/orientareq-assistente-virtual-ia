# OrientaReq — Assistente Virtual com IA

Projeto do bootcamp **Afya - Automação de Dados com IA**, da DIO, no desafio *Construa Seu Assistente Virtual Com Inteligência Artificial*.

O OrientaReq ajuda estudantes e equipes iniciantes de Engenharia de Software a entender requisitos, critérios de aceitação, rastreabilidade, qualidade e testes. Ele responde em português, apresenta exemplos fictícios, indica uma próxima ação e mostra as fontes usadas. A proposta é reduzir dúvidas conceituais sem apresentar respostas inventadas como fatos.

## Como funciona

1. A pergunta passa por verificações de escopo, privacidade e clareza.
2. A recuperação local busca os cartões relevantes usando TF-IDF, similaridade de cosseno e expressões revisadas.
3. Opcionalmente, um LLM executado localmente pelo Ollama interpreta a pergunta e seleciona um dos cartões de evidência.
4. O servidor monta a resposta com o conteúdo previamente revisado, sem aceitar fatos livres gerados pelo modelo. Se não encontrar evidência suficiente, solicita esclarecimento ou informa a limitação.

## Executando o protótipo

É necessário ter o [Node.js](https://nodejs.org/) 20 ou superior. Não é preciso instalar bibliotecas ou configurar chave de API para testar o modo local.

```bash
node src/server.mjs
```

Abra **http://127.0.0.1:4173** no navegador. Experimente:

- Qual a diferença entre RF e RNF?
- O que são critérios de aceitação?
- O que é teste de regressão?
- Pode dar um exemplo?
- Qual a capital da França? (a resposta deve indicar que a pergunta está fora da base).

### Modo com LLM (opcional)

Instale o [Ollama](https://ollama.com/) e disponibilize o modelo:

```bash
ollama pull qwen2.5:1.5b
```

Com o serviço Ollama em execução, no PowerShell:

```powershell
$env:AI_MODE = "ollama"
$env:OLLAMA_MODEL = "qwen2.5:1.5b"
node src/server.mjs
```

Em Linux/macOS: `AI_MODE=ollama OLLAMA_MODEL=qwen2.5:1.5b node src/server.mjs`.

O adaptador usa a API local `/api/chat` com saída estruturada e validação dos identificadores. Se o modelo estiver indisponível, volta para a recuperação local. **Nesta versão, o modo local foi executado e testado; a integração Ollama foi testada com respostas simuladas da API, não com inferência real do modelo.** A interface está implementada e o acesso HTTP foi validado automaticamente; não houve validação visual em navegador.

## Os seis passos do desafio

| Etapa | Entrega |
|---|---|
| 1. Documentação | [Persona, escopo, arquitetura e segurança](docs/01-documentacao-agente.md) |
| 2. Base de conhecimento | [15 cartões e 5 fontes](data/knowledge.json) · [Critérios de seleção](docs/02-base-conhecimento.md) |
| 3. Prompts | [Diretriz, exemplos e casos-limite](docs/03-prompts.md) |
| 4. Aplicação funcional | [Servidor](src/server.mjs) · [Motor](src/engine.mjs) · [Interface](src/index.html) |
| 5. Avaliação | [Métricas e limitações](docs/04-metricas.md) · [Testes](tests/) |
| 6. Pitch | [Roteiro](docs/05-pitch.md) (roteiro para gravação) |

## Resultados medidos

| Avaliação | Resultado |
|---|---:|
| Conjunto de desenvolvimento, antes dos ajustes | 32/34 (94,1%) |
| Conjunto de desenvolvimento, depois dos ajustes | 34/34 (100%) |
| Validação com 18 novas formulações, depois dos ajustes | 12/18 (66,7%) |
| Referências válidas nas respostas do conjunto de desenvolvimento | 22/22 |
| Testes automatizados de motor, contrato do LLM e HTTP | 44/44 |

Os resultados de desenvolvimento não representam generalização. A validação com perguntas novas mostrou quatro abstenções no domínio e duas escolhas inadequadas de cartão. Essa evidência delimita o alcance do protótipo e orienta melhorias futuras.

```bash
node --test tests/engine.test.mjs tests/server.test.mjs
node tests/evaluate.mjs
node tests/exploratory.mjs
node tests/holdout.mjs
```

## Organização

```text
orientareq/
├── README.md
├── package.json
├── data/       # cartões e referências
├── docs/       # seis etapas, métricas, evidências e pitch
├── src/        # motor, servidor e interface
└── tests/      # casos de teste e scripts de avaliação
```

## Referências e créditos

- [Repositório-base do desafio DIO](https://github.com/digitalinnovationone/dio-lab-bia-do-futuro) e [projeto Edu, de referência](https://github.com/falvojr/dio-lab-bia-do-futuro).
- [IREB — CPRE Glossary](https://cpre.ireb.org/en/downloads-and-resources/glossary).
- ISTQB: [teste de aceitação](https://glossary.istqb.org/en_US/term/acceptance-testing), [partição de equivalência](https://glossary.istqb.org/en_US/term/equivalence-partition) e [teste de regressão](https://glossary.istqb.org/pt_BR/term/teste-de-regressao).
- [OWASP ASVS](https://asvs.owasp.org/) e [Ollama API](https://docs.ollama.com/api/chat).

A base, os exemplos fictícios, o código e a documentação deste protótipo foram produzidos especificamente para este desafio, com assistência de IA. Não foram copiadas a base financeira ou a implementação do projeto de exemplo. Não são usados dados pessoais reais.
