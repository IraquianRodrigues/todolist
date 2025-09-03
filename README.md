<div align="center">

# ✅ To‑Do List (Full Stack)

Projeto curto que usei para mostrar como organizo ideias, escrevo código claro e cuido da experiência do usuário. É uma to‑do list — justamente para que nada distraia da arquitetura e das decisões.

Projeto feito para uma vaga de estágio backend na RzCode

</div>

## 1. Visão Rápida

| O que tem | Status |
|-----------|--------|
| CRUD completo de tarefas | ✅ |
| Autenticação própria (sessions + cookie) | ✅ |
| Escopo por usuário (cada um só vê suas tarefas) | ✅ |
| Filtro (todas / pendentes / concluídas) | ✅ |
| Edição inline + feedback por toast | ✅ |
| UI responsiva + dark elegante | ✅ |
| Código limpo, organizado em camadas | ✅ |
| Testes automatizados (Vitest) | ✅ |

## 2. Por que este projeto?

Escolhi algo familiar para que o foco não seja a regra de negócio e sim:

- Clareza de código e separação de responsabilidades.
- Uso consciente dos recursos do **Next.js 15 App Router** (Server Components + Server Actions + Route Handlers).
- Implementação manual de autenticação (mostrando entendimento de sessões, segurança básica e escopo de dados) sem depender de bibliotecas prontas.
- Pequenas melhorias de UX (feedback imediato, animação leve, estados vazios, contagem dinâmica, acessibilidade básica).

## 3. Stack & Decisões

| Área | Tecnologia / Razão |
|------|---------------------|
| UI / SSR | Next.js 15 (App Router). Aproveito server components para reduzir bundle. |
| Estilos | Tailwind CSS 4 (modo inline) + util classes próprias para consistência visual. |
| ORM | Prisma (tipagem forte, migração simples, DX ótima). |
| Banco | PostgreSQL (Neon / local). Relacional facilita evolução futura (ex: compartilhamento, tags). |
| Auth | Session table + cookie HttpOnly + expiração. Controle completo. |
| Criptografia | bcryptjs para hash de senha. |
| Feedback | Provider de toasts leve em React. |

## 4. Arquitetura em Camadas

```
src/
	app/
		page.tsx              -> Componente server: carrega usuário + tarefas
		login/page.tsx        -> Tela de autenticação
		actions/taskActions.ts -> Server Actions (mutations seguras)
		api/tasks/*           -> Endpoints REST (uso alternativo / fallback)
		api/auth/*            -> Registro / login / logout
	components/             -> UI reutilizável (TaskItem, ToastProvider...)
	lib/
		prisma.ts             -> Singleton do Prisma
		auth.ts               -> Funções de sessão / hashing
prisma/
	schema.prisma           -> Modelos Task, User, Session
```

Fluxo principal em plain language: o servidor monta a página já com usuário + tarefas; o usuário interage; ações de mudança vão para o servidor (server actions ou REST) e a interface é revalidada. Sem estados complexos no client.

## 5. Autenticação

1. Registro: cria usuário com `passwordHash` (bcrypt).
2. Login: gera token aleatório, armazena em `Session` com `expiresAt` e seta cookie HttpOnly.
3. Cada ação verifica sessão antes de tocar nos dados.
4. Logout: invalida sessão removendo cookie + registro.

Implementei manual para demonstrar entendimento das peças. Em produto maior avaliaria libs (NextAuth/Lucia) por robustez e menos superfície de risco.

## 6. UX & Detalhes

- Lista dividida: ao ver "Todas", mostro primeiro pendentes (prioridade cognitiva) e depois concluídas.
- Estados vazios claros e amigáveis em cada filtro.
- Animação discreta (fade-in-up) na entrada das tasks, sem exageros.
- Correção de bug: um pseudo‑elemento `:after` estilístico bloqueava cliques; resolvido com `pointer-events: none` (atenção a camadas de UI).
- Fallback: se uma chamada fetch falha, aciono a server action direto (resiliência simples).

## 7. Como Rodar Localmente

Pré‑requisitos: Node 18+ e um Postgres (local ou Neon).

1. Clone o repositório.
2. Crie `.env` baseado em `.env.example`:
	 ```env
	 DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DBNAME?schema=public"
	 ```
3. Instale dependências e gere o client Prisma:
	 ```bash
	 npm install
	 npm run prisma:generate
	 npm run db:push   # cria as tabelas
	 ```
4. Rode:
	 ```bash
	 npm run dev
	 ```
5. Acesse: http://localhost:3000

## 8. Endpoints (para inspeção / API clients)

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /api/auth/register | Cria usuário `{ email, password, name? }` |
| POST | /api/auth/login | Autentica e cria sessão |
| POST | /api/auth/logout | Encerra sessão |
| GET | /api/tasks | Lista tarefas do usuário logado |
| POST | /api/tasks | Cria tarefa `{ title }` |
| PATCH | /api/tasks/:id | Alterna `completed` ou atualiza título (dependendo payload) |
| DELETE | /api/tasks/:id | Remove tarefa |

## 9. Segurança Básica Aplicada

- Hash de senha com salt (bcrypt).
- Tokens de sessão aleatórios e únicos.
- Escopo de todas as queries por `userId`.
- Sem dados sensíveis no cliente (somente cookie de sessão opaco).

## 10. Possíveis Evoluções (Roadmap Realista)

| Ideia | Valor | Complexidade |
|-------|-------|--------------|
| Testes (Vitest + Playwright) | Confiabilidade | Média |
| Edição otimista (sem refresh) | UX | Baixa |
| Tags / busca de tarefas | Organização | Média |
| Rate limit em rotas auth | Segurança | Baixa |
| Recuperação de senha | UX / Segurança | Média |
| Deploy (Vercel + Neon) | Acesso público | Baixa |
| Dark/Light toggle persistente | UX | Baixa |

### Testes (snapshot atual)

Incluí **Vitest** com dois exemplos enxutos para provar caminho:

- `auth.test.ts`: hashing + persistência de usuário.
- `taskActions.test.ts`: create / toggle / delete (mock de auth + cleanup).

Rodar:
```bash
npm test
```
Se quiser separar banco só para teste: configure `TEST_DATABASE_URL` no `.env`.

## 11. O que Avaliar no Meu Código

- Clareza: funções curtas, nomes diretos.
- Evolutividade: fácil adicionar colunas ou novas features.
- Observabilidade potencial: pontos claros para inserir logging / métricas.
- Balanceio entre server actions e REST (demonstro ambas abordagens).

- desenvolvido com ❤️ Iraquian Rodrigues



