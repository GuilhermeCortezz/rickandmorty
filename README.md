# Desafio Técnico - Data Sync & Dashboard

Monorepo com:
- `apps/api`: NestJS + TypeORM + PostgreSQL
- `apps/worker`: NestJS worker com cron para sincronização da API Rick and Morty
- `apps/web`: Next.js dashboard

## Requisitos atendidos

- Sync periódico de personagens (paginação completa da API pública)
- Sanitização e persistência local sem duplicidade (`externalId` único + upsert)
- Resiliência para falhas transitórias e `429` com retry/backoff
- API com filtros (`status`, `species`, `name`) e paginação
- Dashboard com filtros em query params (URL compartilhável)
- Exibição do timestamp de último sync bem-sucedido
- Ambiente Docker com `api`, `worker`, `postgres` e `web`

## Como subir com Docker

### Pré-requisitos (Windows)

Instale apenas:

- Docker Desktop (com Compose v2 habilitado)
- Git for Windows

Não é necessário instalar Node.js, PostgreSQL ou pgAdmin localmente para rodar o projeto.

Validar no PowerShell:

```powershell
docker --version
docker compose version
```

### Pré-requisitos (Ubuntu)

Seu ambiente precisa ter o plugin Compose v2 habilitado e acesso ao socket do Docker.

Instalar plugin Compose v2:

```bash
sudo apt update
sudo apt install -y docker-compose-v2
```

Dar permissão ao usuário para executar Docker sem `sudo` (faça logout/login após):

```bash
sudo usermod -aG docker $USER
```

Validar:

```bash
docker compose version
docker ps
```

Se ainda estiver sem permissão, rode temporariamente com `sudo`.

### Subida dos serviços

```bash
docker compose up --build
```

Fallback para ambientes legados (Compose v1):

```bash
docker-compose up --build
```

Serviços:
- Web: http://localhost:3000
- API: http://localhost:3001/api/characters
- Sync status: http://localhost:3001/api/sync/status
- Postgres (host): `localhost:5433` (interno entre containers continua `5432`)

Se sua máquina já usa a porta `5432`, mantenha `POSTGRES_HOST_PORT=5433` (padrão). Se quiser outra, exporte antes de subir:

```bash
export POSTGRES_HOST_PORT=5434
docker compose up --build
```

No PowerShell (Windows), para trocar a porta:

```powershell
$env:POSTGRES_HOST_PORT="5434"
docker compose up --build
```

### Execução no Windows

```powershell
git clone https://github.com/GuilhermeCortezz/rickandmorty.git
cd rickandmorty
docker compose up --build
```

## Rodando sem Docker (opcional)

### API
```bash
cd apps/api
npm install
export DATABASE_URL=postgres://postgres:postgres@localhost:5432/rickmorty
npm run migration:run
npm run start:dev
```

### Worker
```bash
cd apps/worker
npm install
export DATABASE_URL=postgres://postgres:postgres@localhost:5432/rickmorty
npm run start:dev
```

### Web
```bash
cd apps/web
npm install
export API_BASE_URL=http://localhost:3001/api
npm run dev
```

## Exemplos de filtros

- `GET /api/characters?status=Alive&species=Human&page=1&limit=20`
- `GET /api/characters?name=rick`
