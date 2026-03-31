# Academic

Plataforma acadêmica em arquitetura de microsserviços, com frontend Next.js, gateway HTTP em NestJS e serviços assíncronos integrados por Kafka.

O projeto combina uma experiência web voltada para serviços e marketplace acadêmico com um backend distribuído para usuários, produtos e notificações.

## Status Atual

O desenvolvimento já contempla uma base funcional de backend orientada a eventos e uma interface web pronta para evolução de integrações.

Implementado até agora:

- gateway HTTP com Swagger e validação global
- user-service com CRUD via Kafka e persistência em PostgreSQL
- market-service em .NET com CRUD via Kafka e persistência em SQLite
- notification-service consumindo eventos de criação de usuário
- frontend Next.js com páginas institucionais, market, contato e área privada
- rota de contato no frontend com envio de email via Resend
- documentação Swagger para payloads de produtos
- fluxo `GET /products/:id` corrigido entre gateway e market-service

## Arquitetura

| Camada | Tecnologia | Responsabilidade |
| --- | --- | --- |
| Web | Next.js 16 + React 19 | Interface pública e páginas institucionais |
| Gateway | NestJS + Kafka | API HTTP, validação, Swagger e orquestração dos serviços |
| User Service | NestJS + TypeORM + PostgreSQL | Gestão de usuários e publicação de eventos |
| Market Service | .NET 10 + EF Core + SQLite | Gestão de produtos do marketplace |
| Notification Service | NestJS + Mailer + Handlebars | Consumo de eventos e envio de emails |
| Infra local | Kafka + Zookeeper + PostgreSQL | Mensageria e persistência local |

### Fluxo principal

1. O cliente acessa o frontend ou chama a API HTTP do gateway.
2. O gateway converte requisições HTTP em mensagens Kafka.
3. Cada microsserviço consome o tópico correspondente e responde ao gateway.
4. O user-service publica `user.created` após criação de usuário.
5. O notification-service consome o evento e dispara email de boas-vindas.

## Estrutura do Repositório

```text
academic/
├── docker-compose.yml
├── academic.sln
├── gateway/
├── user-service/
├── notification-service/
├── market-service/
└── web/
```

## Módulos

### gateway

Função:

- expor endpoints HTTP para `users` e `products`
- validar payloads com `class-validator`
- documentar a API via Swagger
- encaminhar chamadas para Kafka com request-reply

Pontos relevantes:

- porta padrão: `3000`
- Swagger em `/api`
- integração com `user-service` e `market-service`

Endpoints principais:

- `GET /users`
- `GET /users/:id`
- `POST /users`
- `PATCH /users/:id`
- `DELETE /users/:id`
- `GET /products`
- `GET /products/:id`
- `POST /products`
- `PATCH /products/:id`
- `DELETE /products/:id`

### user-service

Função:

- processar operações de usuários via Kafka
- persistir dados em PostgreSQL com TypeORM
- emitir evento `user.created`

Persistência:

- banco PostgreSQL
- tabela de usuários gerida pelo TypeORM

Observação atual:

- o projeto usa `synchronize: true`, adequado para desenvolvimento local, não para produção

### market-service

Função:

- processar operações de produtos via Kafka
- persistir produtos em SQLite com EF Core
- responder ao gateway com contratos compatíveis ao fluxo Kafka do NestJS

Persistência:

- banco SQLite local
- arquivo em `market-service/storage/market.dev.db` no ambiente de desenvolvimento
- arquivo em `market-service/storage/market.db` no ambiente padrão/containerizado

Operações implementadas:

- listar produtos
- buscar produto por id
- criar produto
- atualizar produto
- remover produto

### notification-service

Função:

- consumir o evento `user.created`
- enviar email de boas-vindas usando SMTP e template Handlebars

Dependências de ambiente:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `MAIL_FROM`

### web

Função:

- apresentar a plataforma ao usuário final
- disponibilizar páginas institucionais, market e serviços
- processar formulário de contato com envio via Resend

Status atual:

- build de produção funcionando
- contato integrado via `/api/contact`
- parte relevante da interface ainda usa dados mockados para market, serviços e notificações

Porta padrão:

- `4000`

## Tecnologias Utilizadas

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- AOS
- Resend

### Backend Node.js

- NestJS 11
- KafkaJS
- TypeORM
- PostgreSQL
- Winston

### Backend .NET

- .NET 10
- EF Core SQLite
- Confluent.Kafka
- DotNetEnv

### Infra local

- Kafka
- Zookeeper
- PostgreSQL 16
- Docker Compose

## Banco de Dados

### user-service

- engine: PostgreSQL
- database padrão: `user_service`
- provisionado no `docker-compose.yml`

### market-service

- engine: SQLite
- schema criado automaticamente no bootstrap do serviço
- diretório persistente: `market-service/storage/`

## Eventos e Tópicos Kafka

### user-service

- `user.find-all`
- `user.find-one`
- `user.create`
- `user.update`
- `user.remove`
- evento: `user.created`

### market-service

- `market.find-all`
- `market.find-one`
- `market.create`
- `market.update`
- `market.remove`

## Como Executar Localmente

### Pré-requisitos

- Node.js 20+
- npm
- .NET SDK 10
- Docker Desktop ou Docker Engine com Compose

### 1. Subir infraestrutura e serviços containerizados

Na raiz do repositório:

```bash
docker compose up -d zookeeper kafka db user_service market_service
```

Isso sobe:

- Kafka
- Zookeeper
- PostgreSQL
- user-service
- market-service

### 2. Subir o notification-service

```bash
cd notification-service
npm install
npm run start:dev
```

### 3. Subir o gateway

```bash
cd gateway
npm install
npm run start:dev
```

API disponível em:

```text
http://localhost:3000
```

Swagger disponível em:

```text
http://localhost:3000/api
```

### 4. Subir o frontend

```bash
cd web
npm install
npm run dev
```

Frontend disponível em:

```text
http://localhost:4000
```

## Variáveis de Ambiente

Cada módulo possui ou pode possuir seu próprio `.env`.

### market-service

Exemplos de chaves:

```env
ConnectionStrings__MarketDb=Data Source=storage/market.dev.db
Kafka__BootstrapServers=localhost:9092
Kafka__GroupId=market-service-consumer
```

### user-service

Exemplos de chaves esperadas:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=user_service
KAFKA_BROKER=localhost:9092
```

### gateway

Exemplos de chaves esperadas:

```env
PORT=3000
KAFKA_BROKER=localhost:9092
```

### notification-service

Exemplos de chaves esperadas:

```env
KAFKA_BROKER=localhost:9092
SMTP_HOST=seu-smtp
SMTP_PORT=587
SMTP_USER=usuario
SMTP_PASS=senha
MAIL_FROM="Academic <no-reply@academic.local>"
```

### web

Exemplo mínimo para contato:

```env
RESEND_API_KEY=sua_chave
EMAIL_TO=destino@exemplo.com
```

## Desenvolvimento Feito Até Agora

### Backend

- criação do gateway HTTP com integração Kafka
- CRUD de usuários via mensageria
- CRUD de produtos via mensageria
- criação de banco SQLite para o market-service
- externalização de conexões sensíveis do market-service para `.env`
- suporte a `GET /products/:id` no fluxo completo entre gateway e market-service
- adição de documentação Swagger com exemplos de payload para produtos
- criação de tópicos Kafka do market-service e espera de prontidão para eleição de líder

### Frontend

- construção da landing page e páginas institucionais
- implementação visual do market com filtros e detalhes
- criação da rota de contato com envio de email
- estruturação de páginas privadas como profile, followup, settings e notification

### Infra

- compose local para Kafka, Zookeeper, PostgreSQL, user-service e market-service
- volume persistente para PostgreSQL
- volume persistente para SQLite do market-service no container

## Estado Atual de Qualidade

O projeto está em uma fase intermediária entre prova de conceito e consolidação.

Situação atual:

- builds principais funcionando
- integração principal de backend ativa
- frontend com boa base visual
- documentação raiz agora consolidada
- cobertura de testes ainda baixa
- alguns módulos ainda dependem de execução manual fora do Docker Compose

## Débitos Técnicos Conhecidos

- o frontend ainda usa mocks em partes importantes do market e de áreas privadas
- o compose ainda não sobe gateway, notification-service e web
- os READMEs internos de alguns serviços ainda estão genéricos
- a suíte de testes do gateway precisa alinhamento de versões de Jest e ts-jest
- a solução `.sln` merece revisão para refletir com precisão a estrutura atual do projeto

## Próximos Passos Recomendados

1. integrar o frontend ao gateway nas páginas do market
2. adicionar gateway, notification-service e web ao `docker-compose`
3. estabilizar e ampliar testes automatizados
4. revisar autenticação e autorização
5. padronizar observabilidade, logs e health checks

## Licença

Projeto acadêmico e pessoal para estudo, portfólio e evolução arquitetural.