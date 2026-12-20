# Smart CX AI

Plataforma de atendimento com IA generativa composta por frontend web, API Gateway em Node.js e serviço de IA em Python (Flask) integrado ao Gemini, com base preparada para evolução enterprise (Oracle Database, Elasticsearch e Kubernetes).

## Demonstração

| Tela / Fluxo | Captura |
| :--- | :--- |
| Interface e análise de ticket | ![Demo 1](assets/demo1.png) |
| Resposta da IA ao texto do cliente | ![Demo 2](assets/demo2.png) |

## Arquitetura atual

- `frontend/`: interface web (`index.html`, `app.js`, `style.css`).
- `backend-node/`: API Gateway em Node.js, abstração de repositórios (`repositories/`) e integração assíncrona com Elasticsearch (`services/elasticIndexer.js`).
- `ai-service-python/`: serviço Flask (`/health` e `/analyze`) com `gemini-3.5-flash-lite`.
- `database/oracle/`: DDL inicial (`init_tickets.sql`).
- `k8s/`: manifestos de deployment, serviço e configuração.
- `docker-compose.yml` e `docker-compose.enterprise.yml`: orquestração local e perfil enterprise.

## Como rodar localmente

1. Configure as variáveis de ambiente em `ai-service-python/.env` (não versionar).
2. Suba o serviço Python (`python app.py` no ambiente virtual) e o gateway Node (`node server.js`).
3. Abra o frontend e envie um ticket para validar sentimento e sugestão da IA.


Em desenvolvimento versão 0.1