#!/usr/bin/env bash
set -euo pipefail

dry_run="${1:-}"
say(){ printf "\033[36m%s\033[0m\n" "$1"; }
warn(){ printf "\033[33m%s\033[0m\n" "$1"; }
fail(){ printf "\033[31m[ERRO] %s\033[0m\n" "$1"; exit 1; }

[ -d ".git" ] || fail "Repo Git não encontrado. Execute na raiz do projeto."
git rev-parse --is-inside-work-tree >/dev/null

deploy_hook="${VERCEL_DEPLOY_HOOK_URL:-}"
if [ -z "$deploy_hook" ] && [ -f ".env.vercel" ]; then
  hook=$(grep -E '^\s*VERCEL_DEPLOY_HOOK_URL\s*=' .env.vercel | sed -E 's/^\s*VERCEL_DEPLOY_HOOK_URL\s*=\s*//')
  deploy_hook="${hook:-}"
fi

commit_intro=""

# 1) Commit que adicionou src/app/search/page.tsx
if [ -f "src/app/search/page.tsx" ]; then
  commit_intro="$(git log --diff-filter=A --format=%H -- src/app/search/page.tsx | head -n 1 || true)"
  [ -n "$commit_intro" ] && say "Página de busca encontrada. Commit de introdução: $commit_intro"
fi

# 2) Caso não ache, procurar por useSearchParams
if [ -z "$commit_intro" ]; then
  say "Buscando commits com 'useSearchParams'..."
  commit_intro="$(git log -S "useSearchParams" --format=%H -- src/app | tail -n 1 || true)"
  [ -n "$commit_intro" ] && say "Commit candidato (useSearchParams): $commit_intro"
fi

[ -n "$commit_intro" ] || fail "Não consegui localizar o commit de introdução da busca automaticamente."

stable="$(git rev-parse "${commit_intro}~1")"
say "Commit estável (anterior): $stable"

if [ "$dry_run" = "--dry-run" ]; then
  say "[DryRun] Parando antes de aplicar rollback."
  exit 0
fi

stamp="$(date +%Y%m%d-%H%M%S)"
backup="safety-before-search-$stamp"
git branch "$backup" >/dev/null
say "=> Branch de segurança criado: $backup"

git reset --hard "$stable"
say "=> Resetado para $stable"

tag="stable-before-search-$stamp"
git tag -a "$tag" -m "Volta ao estado anterior à busca ($stable)"
branch="$(git rev-parse --abbrev-ref HEAD)"
git push origin "$branch" --force
git push origin "$tag"

if [ -n "$deploy_hook" ]; then
  say "==> Disparando Deploy Hook do Vercel"
  curl -s -X POST "$deploy_hook" >/dev/null || true
else
  warn "Sem Deploy Hook — o Vercel deve deployar pelo push."
fi
say "==> Rollback aplicado."
