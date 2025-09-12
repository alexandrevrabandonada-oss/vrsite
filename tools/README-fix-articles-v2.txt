# FIX ARTICLES v2 (incremental)
1) Extraia este ZIP na raiz do projeto (onde está package.json).
2) Execute `tools\fix-articles-v2.bat` (duplo clique).
3) Coloque PDFs em `public/articles` (pode usar subpastas como tags).
4) Rode `npx vercel dev` e acesse:
   - /artigos (lista com layout melhor e tags)
   - /artigos/[slug] (detalhe com PdfViewer)
5) O JSON gerado fica em `public/data/articles.json`.
