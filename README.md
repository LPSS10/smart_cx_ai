# SmartCX AI

Protótipo de plataforma de atendimento ao cliente (CX) com triagem e sugestão de resposta via IA Generativa, estruturado em microsserviços para portfólio (foco em vaga Full Stack Júnior / IA).

## Arquitetura atual (versão de commit)

```text
[Frontend: HTML/CSS/JS]
         |
         v  HTTP (REST)
[backend-node: Express :3000] ---> [Memória temporária (em evolução p/ Oracle + Elasticsearch)]
         |
         v  POST /analyze
[ai-service-python: Flask :5000] ---> [Gemini API]


Em desenvolvimento versão 0.1