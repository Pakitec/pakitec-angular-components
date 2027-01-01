# Revisao de Codigo SCRUM-3880

<!-- sdd:section specs.code-review-template:start -->
Revisao final consultiva executada apos `QA: PASS`, via Open Code Review em modo delegation. Consultiva: registra achados para analise, nunca bloqueia a conclusao da issue.

## Status

`REVIEWED`

## Comandos OCR executados

- `npx -y @alibaba-group/open-code-review delegate preview` (66 arquivos revisaveis de 148, antes das exclusoes do escopo)
- `npx -y @alibaba-group/open-code-review delegate rule <particles.ts, particles.scss, verify-treeshaking.mjs, package.json, aurora.stories.ts>`

## Arquivos revisados

Working tree de `feat/SCRUM-3880` contra `af7ee9e`, em `projects/pakitec-angular-components/`.

- Leitura completa: `src/lib/internal/motion/*` (sem specs), os 12 itens em `src/lib/components/` (TS e SCSS), `scripts/verify-treeshaking.mjs`, diffs de `package.json`, `tsconfig.lib.json` e `components/index.ts`.
- Leitura parcial: `README.md` (diff), `testing/ssr-host.component.ts`, `magnet/paki-magnet.spec.ts`.
- Somente busca por padroes: stories e demais arquivos de `src/testing/`.
- Excluidos: instrumentacao SDD, `evidence/`, `documentation.json`, `package-lock.json`.

## Achados por severidade

### Critical

Nenhum.

### High

Nenhum.

### Medium

1. `src/lib/components/magnet/paki-magnet.ts:147` (com `:170` e `:201`): o retorno suave e cancelado pelo movimento seguinte. Ao sair do alcance, `release(true)` zera `pull` e cria a animacao. No proximo `pointermove` ainda fora do alcance, `if (!this.pull) this.cancelReturn()` cancela essa animacao, e o elemento salta para a posicao original. Com o mouse em movimento continuo, `magnetDuration` quase nao tem efeito. O teste em `paki-magnet.spec.ts:87-105` so cobre o movimento de volta ao alcance.
   - Recomendacao: cancelar o retorno somente quando o ponteiro voltar ao alcance. Para medir a posicao original durante o retorno, descontar o `translate` calculado no momento. Adicionar teste com dois movimentos fora do alcance.

### Low

1. `src/lib/internal/motion/text-entrance.scss:12` e `src/lib/components/reveal/paki-reveal.ts:172`: texto e blocos ainda nao revelados ficam com opacidade 0, sem regra para impressao. Imprimir antes de rolar a pagina tende a gerar areas em branco (nao verificado em navegador). Recomendacao: mostrar o estado final em `@media print` e em `beforeprint`.
2. `src/lib/internal/motion/theme-color.ts:39` e `:53`: `var()` aninhado (`color-mix(in srgb, var(--inexistente) 50%, red)`) passa em `CSS.supports` e e aceito como cor valida. Em `paki-gradient-text`, o gradiente fica invalido no calculo e o texto, com preenchimento transparente, pode sumir. Recomendacao: rejeitar a cor quando um `var()` interno sem reserva nao resolver.
3. `src/lib/components/star-border/paki-star-border.ts:145` e `:148`: `[inert]` de ancestral e lido so na sincronizacao inicial ou em mudanca de atributo do proprio host. Um ancestral que vira `inert` depois nao para a borda. Recomendacao: tratar em CSS (`[inert] .paki-star-border`) ou observar o ancestral.

## Observacoes

Esta etapa nao bloqueia `BUILD_COMPLETED`. Achados `critical`/`high` sao alertas para analise humana e devem virar novas tarefas quando pertinentes.

Achados obtidos por leitura do codigo; nenhum teste ou navegador foi executado nesta etapa.
<!-- sdd:section specs.code-review-template:end -->
