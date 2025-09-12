VR Abandonada — Freeze Kit
==========================

Objetivo: "travar" a versão que está funcionando (feed via Instagram Graph v23),
evitar regressões e ter verificações rápidas antes de qualquer mudança.

O que vem no kit
----------------
- .npmrc .................. trava instalações com versões exatas e checa versão do Node
- .editorconfig ........... normaliza finais de linha e indentação
- .gitattributes .......... força LF e marca binários
- scripts/sanity.mjs ...... verifica .env.local, duplicatas em /app e versão da API v23
- scripts/freeze.ps1 ...... cria backup do .env.local, inicializa git, faz commit e tag

Como usar (Windows PowerShell)
------------------------------
1) Copie todo o conteúdo deste zip para a RAIZ do projeto.
2) Abra o PowerShell na raiz e rode:
     npm ci
3) Trave baseline e crie tag:
     .\scripts\freeze.ps1
4) Suba o dev e faça o smoke test (em outro terminal deixe 'npm run dev' rodando):
     node scripts/sanity.mjs

Dicas de fluxo seguro
---------------------
- Instale dependências com 'npm ci' (reproduz o package-lock.json exatamente).
- Crie branches para mudanças: git checkout -b feat/nome-da-tarefa
- Antes de commitar, rode:
     node scripts/sanity.mjs
  Ele avisa sobre duplicatas (.js vs .ts), falta de variáveis e versão da API.

Rollback rápido
----------------
- Para voltar ao estado estável:
     git checkout -f v0.3-feed-stable
  (ou 'git reset --hard v0.3-feed-stable' se preferir)

Observação
----------
- A rota /api/instagram deve estar em 'app/api/instagram/route.ts' usando v23.0 do Graph.
- .env.local precisa ter:
     INSTAGRAM_USER_ID=17841446140635566   (exemplo)
     INSTAGRAM_ACCESS_TOKEN=SEU_TOKEN_AQUI

Data do kit: 2025-09-08T16:00:29.584615Z
