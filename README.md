# Simulado FGV — Conhecimentos Gerais + Específicos

Plataforma de simulados com cadastro/login, prova de **70 questões por tentativa**, dividida em dois módulos:

- **Módulo I – Conhecimentos Gerais**: 40 questões (12 Português, 12 Inglês, 5 Raciocínio Lógico, 6 Atualidades/IA,
  5 Legislação), **peso 1,0** cada.
- **Módulo II – Conhecimentos Específicos**: 30 questões (12 Desenvolvimento de Sistemas, 6 Segurança da
  Informação, 6 Banco de Dados, 3 Gestão e Governança de TI, 3 BI), **peso 2,5** cada.

Pontuação máxima por tentativa: **115 pontos** (40 + 75). O dashboard e o ranking mostram tanto a pontuação
ponderada quanto o número bruto de acertos (x/70), com detalhamento por módulo, disciplina e tópico.

## Stack

- **Next.js 14** (App Router) + TypeScript + Tailwind CSS
- **Prisma ORM** + **PostgreSQL** (funciona com Vercel Postgres, Neon ou Supabase — todos têm plano gratuito)
- Autenticação própria (sem serviço externo): senha com hash `bcrypt`, sessão via cookie `httpOnly` assinado com `jose` (JWT)
- Banco de questões: arquivo estático versionado em `data/questions.ts` (fácil de editar/ampliar)

Nenhuma chave de API paga é necessária. O único serviço externo é o banco Postgres (há opções gratuitas).

---

## 1. Rodar localmente (opcional, antes de publicar)

```bash
npm install
cp .env.example .env
# edite o .env com a URL do seu banco Postgres (veja o passo 3 abaixo) e um SESSION_SECRET aleatório
npx prisma db push   # cria as tabelas no banco
npm run dev           # abre em http://localhost:3000
```

## 2. Publicar no GitHub

```bash
cd fgv-quiz
git init
git add .
git commit -m "Simulado FGV - versão inicial"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/fgv-quiz.git
git push -u origin main
```

> Crie o repositório vazio antes em https://github.com/new (não marque "adicionar README", pois já existe um).

## 3. Criar o banco de dados Postgres (gratuito)

Escolha uma opção (qualquer uma funciona igual, o Prisma só precisa da `DATABASE_URL`):

- **Vercel Postgres / Neon**: no painel da Vercel → aba **Storage** → **Create Database** → Postgres (Neon). Ele já gera `DATABASE_URL` e `DIRECT_URL` automaticamente e pode até conectar direto ao projeto.
- **Supabase** (https://supabase.com): crie um projeto gratuito → **Project Settings → Database** → copie a "Connection string" (URI) para `DATABASE_URL` e a versão "Direct connection" para `DIRECT_URL`.

## 4. Publicar na Vercel

1. Acesse https://vercel.com → **Add New → Project**.
2. Importe o repositório `fgv-quiz` do seu GitHub (autorize a Vercel a acessar sua conta GitHub quando solicitado).
3. Em **Environment Variables**, adicione:
   - `DATABASE_URL` → string de conexão do banco (passo 3)
   - `DIRECT_URL` → string de conexão direta do banco (passo 3)
   - `SESSION_SECRET` → uma string aleatória longa (pode gerar em https://generate-secret.vercel.app/32 ou rodando `openssl rand -base64 32`)
4. Clique em **Deploy**.
5. Após o primeiro deploy, rode a criação das tabelas no banco de produção a partir da sua máquina (uma única vez):
   ```bash
   DATABASE_URL="<mesma URL usada na Vercel>" DIRECT_URL="<mesma URL direta>" npx prisma db push
   ```
6. Pronto — a Vercel te dará uma URL pública (ex.: `fgv-quiz.vercel.app`). Esse é o link que você pode compartilhar; qualquer pessoa poderá se cadastrar em `/register`.

### Atualizações futuras
Sempre que você (ou eu) alterar o código, basta:
```bash
git add .
git commit -m "descrição da mudança"
git push
```
A Vercel publica automaticamente a cada push na branch `main`.

---

## Estrutura de pastas

```
data/questions.ts             → banco de questões do Módulo I (Geral, peso 1,0)
data/questions_especificas.ts → banco de questões do Módulo II (Específicas, peso 2,5)
data/exam.ts                  → combina os dois bancos e monta a prova de 70 questões / 115 pontos
prisma/schema.prisma           → modelos do banco (User, ExamSession, Attempt)
src/lib/session.ts             → autenticação (cookie assinado)
src/lib/grade.ts               → correção da prova e cálculo de desempenho por módulo/disciplina/tema
src/app/api/...                → rotas de backend (registro, login, iniciar/enviar prova, dashboard, ranking)
src/app/...                    → páginas (login, registro, prova, resultado, dashboard, ranking)
```

## Ampliando o banco de questões

- Para o **Módulo I**, edite `data/questions.ts` (array `QUESTIONS`) e ajuste `GERAL_PROPORTIONS` se quiser
  mudar quantas questões de cada disciplina entram por prova.
- Para o **Módulo II**, edite `data/questions_especificas.ts` (array `QUESTIONS_ESPECIFICAS`) e ajuste
  `ESPECIFICO_PROPORTIONS` da mesma forma.
- Cada questão precisa de `subject`, `topic`, `text`, `options` (5 alternativas) e `correctIndex` (0 a 4).
  O `weight` (peso) e o `module` já vêm fixos por arquivo (1,0 no Geral, 2,5 nas Específicas) — se quiser pesos
  diferentes por questão individual, basta ajustar o campo `weight` daquele item específico.
