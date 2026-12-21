# 6. Pitch — OrientaReq

**Formato:** apresentação de aproximadamente três minutos. Roteiro escrito para apresentação oral; a gravação ainda não foi realizada.

## Roteiro

Quando uma equipe começa a planejar um software, uma das primeiras dificuldades é transformar uma necessidade em requisitos claros e testáveis. Um estudante pode confundir uma funcionalidade com uma característica de qualidade, ou escrever um critério de aceitação que não permite verificar se o sistema atende ao que foi pedido. Essas dúvidas parecem simples, mas podem gerar retrabalho e problemas de comunicação ao longo do desenvolvimento.

O OrientaReq é uma proposta de assistente virtual educacional voltado para engenharia de requisitos e qualidade de software. Seu objetivo é ajudar estudantes e equipes iniciantes a entender conceitos, consultar exemplos práticos e decidir o próximo passo. Imagine uma pessoa que está definindo os requisitos de um aplicativo de tarefas e precisa distinguir requisitos funcionais dos não funcionais. Ela pode fazer essa pergunta diretamente na interface de conversa.

O assistente procura a informação em uma base de quinze cartões de conhecimento, sustentados por cinco referências especializadas, como os glossários do IREB e do ISTQB e o padrão de verificação de segurança da OWASP. A resposta apresenta uma explicação em português, um exemplo fictício, uma sugestão de aplicação e a fonte utilizada. Assim, a pessoa pode conferir a origem da informação.

A aplicação usa JavaScript e Node.js. A busca local emprega similaridade textual e não exige uma chave de API. Existe também uma integração opcional com um modelo de linguagem local, pelo Ollama. Nesse modo, o modelo seleciona um cartão, mas a resposta continua sendo composta com informações revisadas. Quando não há evidência suficiente, o agente informa a limitação em vez de inventar.

Na primeira rodada de avaliação, trinta e dois dos trinta e quatro casos de desenvolvimento passaram. Depois dos ajustes, os trinta e quatro passaram. Em dezoito perguntas novas, o resultado foi de doze acertos, o que revelou limitações diante de formulações diferentes. Foram executados quarenta e quatro testes automatizados com sucesso, inclusive os testes da interface HTTP e do contrato simulado do modelo de linguagem.

O valor do projeto está em combinar uma conversa simples, fontes transparentes e uma arquitetura de baixo custo. Como próximos passos, a proposta é testar o modelo de linguagem real, ampliar a cobertura da base e realizar avaliações independentes com mais usuários. O OrientaReq demonstra que um assistente útil pode começar pequeno, explicar seus limites e evoluir a partir de evidências.
