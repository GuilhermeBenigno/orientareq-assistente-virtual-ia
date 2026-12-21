# 1. Documentação do agente

## Caso de uso e objetivo

**Objetivo:** ajudar pessoas que estão aprendendo Engenharia de Requisitos e qualidade de software a consultar conceitos fundamentais, identificar exemplos de aplicação e decidir um próximo passo, utilizando referências identificadas.

**Problema:** uma pergunta sobre requisitos pode receber respostas genéricas ou confundir uma funcionalidade, um atributo de qualidade e um critério de aceitação. A falta de rastreabilidade dificulta conferir a informação.

**Público:** estudantes de Engenharia de Software, desenvolvedores iniciantes, pessoas analistas de requisitos e integrantes de equipes de QA.

**Persona:** estudante que está preparando a especificação de um aplicativo e precisa entender como escrever requisitos verificáveis. A pessoa consulta o assistente em português, sem necessariamente dominar a terminologia.

## Comportamento e arquitetura

O agente deve ser didático, direto e orientado à ação: explicar apenas o que está coberto pela base, mostrar um exemplo fictício e indicar uma atividade simples que ajude a aplicar o conceito. Não determina conformidade de um produto nem substitui avaliação profissional.

```mermaid
flowchart LR
 A[Interface de conversa] --> B[API local]
 B --> C[Validação de entrada]
 C --> D[Recuperação lexical]
 E[(Cartões JSON e fontes)] --> D
 D --> F{LLM habilitado?}
 F -->|Não| H[Seleção local]
 F -->|Sim| G[Ollama: plano JSON]
 G --> I[Validação de ID e formato]
 I --> H
 H --> J[Resposta fundamentada ou abstenção]
 J --> A
```

O servidor Node.js lê a base JSON e oferece uma interface HTML/CSS/JavaScript. A recuperação calcula pesos TF-IDF, remove termos comuns, normaliza o texto, utiliza similaridade de cosseno e aplica limiares. O LLM opcional pode selecionar evidências, mas não escrever livremente a resposta. Se o transporte falhar, o modo local permanece disponível.

## Limites, privacidade e decisões

- Assuntos fora da base geram abstenção; consultas vagas solicitam esclarecimento.
- Exemplos são fictícios, não contêm dados de pessoas ou empresas reais.
- A aplicação não pede dados pessoais, não persiste conversas no servidor e é servida em loopback. O identificador do último cartão permite algumas perguntas de continuação.
- Padrões de e-mail, CPF, cartão e credenciais são detectados como precaução. Essa filtragem é heurística: não garante anonimização nem proteção contra todas as entradas.
- Tentativas conhecidas de injeção de prompt são rejeitadas. A validação do plano impede que o modelo injete texto livre, embora não garanta que selecione o cartão semanticamente correto.
- O protótipo não é um serviço de produção; não possui autenticação, auditoria persistente, classificação de sensibilidade completa ou proteção integral contra abuso.
