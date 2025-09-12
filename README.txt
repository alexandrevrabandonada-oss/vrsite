# Build 3 — Add-on de Artigos (seguro)

Este pacote mantém a **home** como feed do Instagram e coloca os **artigos** somente dentro de `/artigos`.

## O que vem aqui
- `src/components/ShareBar.tsx` — barra de compartilhamento (client)
- `src/components/PdfViewer.tsx` — visualizador simples em `<iframe>` (client)
- `src/lib/articles.ts` — utilitários para ler `public/data/articles.json`, normalizar caminhos e buscar por slug
- `app/artigos/page.tsx` — lista de artigos
- `app/artigos/[slug]/page.tsx` — página do artigo (usa `PdfViewer` + `ShareBar`)

**Observação importante de paths**: este add-on **não usa** alias `@/src/...`. Importações são **relativas** para evitar erro de resolução.

## Como instalar (2 passos)
1) **Copie** o conteúdo deste zip para a raiz do projeto (mesclando pastas).  
   - Não sobrescreve nada da home.
2) **Rode**:  
   ```bash
   npm run dev
   ```

> Os PDFs devem estar em `public/articles/...` (não use `public/artigos`).  
> O JSON `public/data/articles.json` deve apontar para caminhos começando em `/articles/...`.

Se algum PDF abrir 404, normalize seus caminhos para `/articles/...` no JSON.
