BUILD 1 (v2) — Gerador simples de artigos a partir dos PDFs

Como usar
1) Extraia o zip na raiz do projeto (onde está seu package.json).
2) Dê duplo clique em build1-apply-v2.bat
   - Ele vai criar/atualizar: scripts/generate-articles-from-pdfs.mjs
   - Ajustar o package.json com "prebuild"
   - Rodar "npm run prebuild" e mostrar quantos itens foram encontrados
3) Coloque seus PDFs em public/articles/ (subpastas também valem).
4) Rode:
   npm run prebuild
   npx vercel dev     (ou npm run build)

Saída:
- public/data/articles.json (com campos: title, slug, publicPath, file, size, mtime)
