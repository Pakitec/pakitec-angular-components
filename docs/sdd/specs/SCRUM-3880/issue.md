# Snapshot da issue SCRUM-3880

<!-- sdd:section specs.issue-template:start -->
- Jira: `SCRUM-3880`
- Projeto: `SCRUM`
- Status no momento do planejamento: `Em andamento`
- Capturado em: `2026-12-31T18:40:00Z` (revisão 2 do plano)
- Hash normalizado: `fae5b5af8766163cf9b49f5eadcbe80f568c1961022e48c81f408223b2076566` (SHA-256 do texto das seções Resumo, Descricao e Criterios deste arquivo, com os títulos, sem espaços nas pontas)

## Resumo

Criar o primeiro lote de 12 animações próprias em Angular, inspiradas no React Bits. Antes das animações, corrigir o CI (integração contínua) da `master`.

## Descricao

### Correção do CI (primeira fase)

Após o merge do PR #8 (master `b23b493`), 4 testes de `toast/paki-toast-container.dialog.spec.ts` falharam no CI e o deploy do Storybook parou: https://github.com/Pakitec/pakitec-angular-components/actions/runs/53015402957

Causa raiz (reproduzida em 31/12/2026): `paki-dialog.spec.ts` substitui `HTMLDialogElement.prototype.showModal` e `close` e não restaura os originais. O builder de testes roda com `isolate: false`, então o stub vaza para o teste dos toasts no mesmo worker. O componente de toast não é a causa e não muda.

Correção: restaurar o protótipo ao fim dos testes do diálogo, sem pular, desativar ou enfraquecer testes. Publicação: PR antecipado só da correção para a master, no mesmo card, sem nova versão.

### Animações

Ator: quem desenvolve aplicações com a biblioteca. A biblioteca não oferece animações reutilizáveis. O resultado são 12 itens próprios, acessíveis, configuráveis e importáveis pela API pública.

- Texto: `paki-split-text`, `paki-blur-text`, `paki-shiny-text`, `paki-gradient-text`, `paki-count-up`.
- Interações: `[pakiReveal]`, `paki-spotlight-card`, `[pakiMagnet]`, `paki-tilted-card`, `[pakiStarBorder]`.
- Fundos: `paki-aurora`, `paki-particles`.
- Fora do escopo: demais efeitos.

A descrição completa, com requisitos técnicos e decisão de licença, está no Jira.

## Criterios e campos personalizados

1. Os 12 itens ficam disponíveis na API pública, com story e documentação no README.
2. Com `prefers-reduced-motion: reduce`, nenhum item executa movimento e o conteúdo continua utilizável, também quando a preferência muda durante o uso.
3. SSR (renderização no servidor) e hidratação não geram erro nem divergência.
4. Quem importa só componentes existentes não recebe os novos itens nem three, OGL, GSAP, Motion ou React. Nada existente quebra.
5. `npm run build`, `npm run build-storybook` e os testes passam. Nenhum código do React Bits é copiado ou portado.
6. Cada story apresenta o comportamento e os padrões aprovados na spec.
7. Isolamento dos testes. Dado os testes do diálogo e dos toasts no mesmo worker, quando são executados, então os 4 testes de diálogo modal dos toasts passam, sem teste pulado, desativado ou enfraquecido.
8. CI e Storybook. Dado o PR antecipado da correção mesclado na master, quando o CI executa, então os testes, o build e o deploy do Storybook terminam com sucesso.
9. Toast em modal real. Dado um navegador real com um `paki-dialog` modal aberto, quando um toast é exibido, então ele aparece dentro do diálogo, visível e clicável.

Decisões: base `origin/master` (`b23b493`, 0.7.0). A correção do CI sai antes, em PR próprio e sem nova versão. O Léo pediu a inclusão neste card; a correção fica no isolamento dos testes. `@angular/ssr` e `@angular/platform-server` como devDependencies com teste automatizado. Os 12 itens saem juntos na versão 0.8.0 (tag `v0.8.0` após o merge), em fases. O Léo aprova a tabela de comportamento antes do build.

## Anexos relevantes

A issue não tem anexos.

## Subtarefas existentes

Na revisão 2: `SCRUM-3881` a `SCRUM-3896` (fases, `TASK-001` a `TASK-012` e QA).

Este arquivo e um snapshot para rastreabilidade. A issue Jira continua sendo a fonte da demanda.
<!-- sdd:section specs.issue-template:end -->
