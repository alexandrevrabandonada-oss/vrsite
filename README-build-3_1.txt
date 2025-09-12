BUILD 3.1 • HOTFIX (VR Abandonada)
==================================

O que vem aqui:
- postcss.config.cjs
- tailwind.config.cjs
- app/globals.css

Por quê?
- Evita o erro “module is not defined in ES module scope” (configs agora em CommonJS).
- Move o CSS global para app/globals.css (padrão do Next 13/14 com App Router).

Como aplicar (passo a passo):
1) Feche o servidor (Ctrl+C).
2) Na raiz do projeto, APAGUE se existirem:
   - postcss.config.js
   - tailwind.config.js
   - styles/globals.css  (não é mais usado)
3) Copie estes arquivos para a mesma estrutura do projeto:
   - postcss.config.cjs
   - tailwind.config.cjs
   - app/globals.css  (crie a pasta app/ se não existir)
4) Abra app/layout.tsx e confirme que existe:  import "./globals.css";
5) Limpe o cache do Next:
   PowerShell ->  if (Test-Path ".\.next") { Remove-Item ".\.next" -Recurse -Force }
6) npm install
7) npm run dev

Observação:
- Se aparecer aviso de duplicata na rota /api/instagram, mantenha apenas app/api/instagram/route.ts
  e delete app/api/instagram/route.js.
