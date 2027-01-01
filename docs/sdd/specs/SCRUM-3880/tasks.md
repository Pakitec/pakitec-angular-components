# Tarefas SCRUM-3880

<!-- sdd:section specs.tasks-template:start -->
## Formato

`TASK-ID [P?] [US-ID] Descricao com path exato`

`[P]` marca execucao paralela potencialmente segura: arquivos diferentes e nenhuma dependencia pendente. O build so honra `[P]` quando iniciado com `--parallel`; por padrao a execucao e sequencial e `[P]` e apenas informativo.

Nenhuma tarefa usa `[P]`: todas compartilham `index.ts`, `README.md` ou a página de teste de SSR (renderização no servidor).

`LIB` = `projects/pakitec-angular-components`. `COMP` = `LIB/src/lib/components`.

**ORDEM DE EXECUÇÃO**: `TASK-012` primeiro. Depois, `TASK-001` a `TASK-011`, em sequência. Todas dependem da `TASK-012` mesclada na `master`.

**PRÉ-CONDIÇÃO DAS ANIMAÇÕES (`TASK-001` a `TASK-011`)**: o Léo aprova a seção "Comportamento por item" da `spec.md`. Mudança posterior em gatilho, entrada, padrão ou limite exige nova aprovação. A `TASK-012` não depende dessa aprovação.

Base: a `TASK-012` sai da `origin/master` (referência `b23b493`, 0.7.0). As animações saem da `origin/master` atualizada, já com a `TASK-012`. Os commits não incluem documentos nem instrumentação SDD no PR antecipado (ver `plan.md`).

### Pronto de cada item (vale de TASK-002 a TASK-009)

Cada item entregue atende a todos os pontos:

- Entradas, padrões, estados e limites iguais aos da `spec.md`, com TSDoc.
- Export em `COMP/index.ts`.
- Estado final no servidor e inclusão em `LIB/src/testing/ssr-host.component.ts`.
- Testes: movimento reduzido (inclusive troca durante o uso), desativação, leitor de tela, teclado, toque quando houver hover, falta de recurso, pausa quando contínuo e limpeza na destruição (`AC-028` a `AC-034`, `AC-037`, `AC-038`).
- Story `LIB/src/stories/<nome>.stories.ts`, título `Componentes/<Nome>`, export `Playground`, com controles.
- Seção no `README.md` raiz: uso, entradas e padrões.
- Sem código no topo do módulo que impeça o tree-shaking.
- Implementação própria. Nenhuma consulta ao React Bits. Se algo derivado for necessário, parar e consultar o Léo.
- Validação mínima: `npm run test` e `npm run build`.

## Projetos e ordem (somente em MODO WORKSPACE)

Não se aplica: projeto único.

## Fase 0 - US-006 (P0): correção do CI

**Objetivo**: o CI da `master` volta a passar e o Storybook volta a ser publicado.  
**Teste independente**: entregar só a correção, pelo PR (pull request) antecipado, sem nenhum item de animação.

- [ ] `TASK-012 [US-006]` Restaurar `showModal` e `close` do protótipo `HTMLDialogElement` em `LIB/src/lib/components/dialog/paki-dialog.spec.ts`.
  - Título Jira: Correção do isolamento dos testes do diálogo (CI)
  - Tipo: implementation
  - Ownership: sdd-implementer (captura do `AC-044` pelo `sdd-visual-qa`)
  - Requisitos: `FR-015`, `FR-016`, `FR-017`, `NFR-010`
  - Criterios: `AC-042`, `AC-043`, `AC-044` `[VISUAL]`
  - Dependencias: nenhuma. Não exige a aprovação da tabela "Comportamento por item".
  - Arquivos provaveis: só `LIB/src/lib/components/dialog/paki-dialog.spec.ts`
  - Objetivo: guardar o descritor original, restaurar ao fim de cada teste e remover a propriedade que o ambiente não tinha. Não mudar o componente de toast nem os testes de toast. Sem `skip`, desativação ou teste enfraquecido.
  - Entrega: branch nova a partir da `origin/master`, PR antecipado só com a correção para `master`, sem bump de versão e sem documentos SDD. O Léo aprova e mescla.
  - Validacao:
    1. Antes da correção, a reprodução falha (4 testes); depois, passa: `VITEST_MAX_WORKERS=1 npx ng test --watch=false --include='**/paki-dialog.spec.ts' --include='**/paki-toast-container.dialog.spec.ts'`.
    2. `VITEST_MAX_WORKERS=1 npm run test`, `npm run test`, `npm run build` e `npm run build-storybook`. O `npm run test` verde sozinho não basta.
    3. Antes do merge, evidência oficial do `AC-044` em Chromium, com a story temporária de `plan.md`. Se falhar, parar e consultar o Léo.
    4. Depois do merge, link da execução do CI com testes, build e deploy do Storybook verdes (`AC-043`).
  - Subtarefa Jira: SCRUM-3896
  - Estado: pending

**Checkpoint**: PR antecipado mesclado, CI da `master` verde, Storybook publicado e `AC-044` com evidência oficial.

## Fase 1 - Setup/Fundacao

- [ ] `TASK-001 [US-004]` Criar a base comum em `LIB/src/lib/internal/motion/` e provar SSR e hidratação em `LIB/src/ssr-render.spec.ts` e `LIB/src/ssr-hydration.spec.ts`.
  - Título Jira: Base de movimento e prova de SSR e hidratação
  - Tipo: implementation
  - Ownership: sdd-implementer
  - Requisitos: `FR-005`, `FR-006`, `FR-010`, `NFR-002`, `NFR-005`, `NFR-009`
  - Criterios: `AC-029` (base; completa na `TASK-010`)
  - Dependencias: `TASK-012` mesclada na `master` (além da aprovação da tabela "Comportamento por item")
  - Arquivos provaveis: `package.json`, `package-lock.json`, `LIB/tsconfig.lib.json`, `LIB/tsconfig.lib.prod.json`, `LIB/src/lib/internal/motion/{reduced-motion,fine-pointer,in-view,continuous-activity,frame-loop,render-origin,theme-color,input-limits}.ts` e `*.spec.ts`, `LIB/src/testing/motion-fakes.ts`, `LIB/src/testing/ssr-host.component.ts`, `LIB/src/ssr-render.spec.ts`, `LIB/src/ssr-hydration.spec.ts`
  - Objetivo: instalar `@angular/platform-server` exatamente `22.1.3` e `@angular/ssr` `~22.1.5` em `devDependencies`. Criar a base interna e os fakes. Provar renderização no servidor e hidratação com um componente de prova que usa a base, dentro de `npm run test`.
  - Validacao: `npm ci`, `npm run test`, `npm run build`. Os 212 testes atuais continuam passando. Se a prova falhar, parar e reportar, sem criar itens.
  - Subtarefa Jira: SCRUM-3884
  - Estado: pending

**Checkpoint**: a prova de SSR e hidratação passa em `npm run test`, sem erros `NG05xx`.

## Fase 2 - US-001 (P1)

**Objetivo**: destacar títulos e indicadores com os cinco itens de texto.  
**Teste independente**: usar só os itens de texto na página de teste e nas stories.

### Testes

Incluídos em cada tarefa, em `*.spec.ts` ao lado do item.

### Implementacao

- [ ] `TASK-002 [US-001]` Criar `PakiSplitText` em `COMP/split-text/` e `PakiBlurText` em `COMP/blur-text/`.
  - Título Jira: Texto em sequência: SplitText e BlurText
  - Tipo: implementation
  - Ownership: sdd-implementer
  - Requisitos: `FR-001` a `FR-005`, `FR-007`, `FR-010` a `FR-012`, `NFR-004`, `NFR-007`
  - Criterios: `AC-001` a `AC-004`
  - Dependencias: `TASK-001`
  - Arquivos provaveis: `COMP/split-text/paki-split-text.{ts,scss,spec.ts}`, `COMP/blur-text/paki-blur-text.{ts,scss,spec.ts}`, `LIB/src/lib/internal/motion/text-segments.ts` e `.spec.ts`, `COMP/index.ts`, `LIB/src/stories/{split-text,blur-text}.stories.ts`, `LIB/src/testing/ssr-host.component.ts`, `README.md`
  - Objetivo: animar texto por letra ou palavra, sem quebrar palavras, com texto lido uma vez.
  - Validacao: "Pronto de cada item". Testes de texto vazio, 500 e 501 caracteres, texto alterado, emojis e soma de intervalos até 2000 ms.
  - Subtarefa Jira: SCRUM-3885
  - Estado: pending

- [ ] `TASK-003 [US-001]` Criar `PakiShinyText` em `COMP/shiny-text/` e `PakiGradientText` em `COMP/gradient-text/`.
  - Título Jira: Texto contínuo: ShinyText e GradientText
  - Tipo: implementation
  - Ownership: sdd-implementer
  - Requisitos: `FR-001` a `FR-005`, `FR-007`, `FR-010` a `FR-012`, `NFR-002` a `NFR-004`, `NFR-007`
  - Criterios: `AC-005` a `AC-008`
  - Dependencias: `TASK-002`
  - Arquivos provaveis: `COMP/shiny-text/paki-shiny-text.{ts,scss,spec.ts}`, `COMP/gradient-text/paki-gradient-text.{ts,scss,spec.ts}`, `COMP/index.ts`, `LIB/src/stories/{shiny-text,gradient-text}.stories.ts`, `LIB/src/testing/ssr-host.component.ts`, `README.md`
  - Objetivo: brilho e gradiente contínuos, com pausa fora da tela e versão estática legível.
  - Validacao: "Pronto de cada item". Testes de duração mínima de 1500 ms, cores inválidas, mais de 6 cores e falta de gradiente em texto.
  - Subtarefa Jira: SCRUM-3886
  - Estado: pending

- [ ] `TASK-004 [US-001]` Criar `PakiCountUp` em `COMP/count-up/`.
  - Título Jira: Contador animado: CountUp
  - Tipo: implementation
  - Ownership: sdd-implementer
  - Requisitos: `FR-001` a `FR-005`, `FR-007`, `FR-010` a `FR-012`
  - Criterios: `AC-009` a `AC-011`
  - Dependencias: `TASK-003`
  - Arquivos provaveis: `COMP/count-up/paki-count-up.{ts,scss,spec.ts}`, `COMP/index.ts`, `LIB/src/stories/count-up.stories.ts`, `LIB/src/testing/ssr-host.component.ts`, `README.md`
  - Objetivo: contar por tempo decorrido até o valor final formatado.
  - Validacao: "Pronto de cada item". Testes de valor inválido, troca de valor, ordem decrescente, `locale` inválido, aba oculta e `R$ 1.234,50`.
  - Subtarefa Jira: SCRUM-3887
  - Estado: pending

**Checkpoint**: os cinco itens de texto funcionam isolados. `npm run test`, `npm run build` e `npm run build-storybook` passam.

## Fase 3 - US-002 (P2)

**Objetivo**: revelar conteúdo na rolagem e dar resposta visual a cards e botões.  
**Teste independente**: usar só os cinco itens de interação na página de teste e nas stories.

### Testes

Incluídos em cada tarefa.

### Implementacao

- [ ] `TASK-005 [US-002]` Criar `PakiReveal` em `COMP/reveal/` e `PakiMagnet` em `COMP/magnet/`.
  - Título Jira: Diretivas Reveal e Magnet
  - Tipo: implementation
  - Ownership: sdd-implementer
  - Requisitos: `FR-001` a `FR-005`, `FR-008` a `FR-012`, `NFR-007`
  - Criterios: `AC-012`, `AC-013`, `AC-016`, `AC-017`
  - Dependencias: `TASK-004`
  - Arquivos provaveis: `COMP/reveal/paki-reveal.{ts,spec.ts}`, `COMP/magnet/paki-magnet.{ts,spec.ts}`, `LIB/src/lib/internal/motion/pointer-tracker.ts` e `.spec.ts`, `COMP/index.ts`, `LIB/src/stories/{reveal,magnet}.stories.ts`, `LIB/src/testing/ssr-host.component.ts`, `README.md`
  - Objetivo: Reveal anima `transform` com `composite: 'add'`; Magnet usa `translate`. Um `pointermove` compartilhado.
  - Validacao: "Pronto de cada item". Testes de foco, repetição, elemento desabilitado, as duas diretivas no mesmo elemento e `transform` da aplicação preservado. A story do Magnet marca a posição original.
  - Subtarefa Jira: SCRUM-3888
  - Estado: pending

- [ ] `TASK-006 [US-002]` Criar `PakiSpotlightCard` em `COMP/spotlight-card/` e `PakiTiltedCard` em `COMP/tilted-card/`.
  - Título Jira: Cards interativos: Spotlight e Tilted
  - Tipo: implementation
  - Ownership: sdd-implementer
  - Requisitos: `FR-001` a `FR-005`, `FR-008` a `FR-012`, `NFR-003`, `NFR-007`
  - Criterios: `AC-014`, `AC-015`, `AC-018`, `AC-019`
  - Dependencias: `TASK-005`
  - Arquivos provaveis: `COMP/spotlight-card/paki-spotlight-card.{ts,scss,spec.ts}`, `COMP/tilted-card/paki-tilted-card.{ts,scss,spec.ts}`, `COMP/index.ts`, `LIB/src/stories/{spotlight-card,tilted-card}.stories.ts`, `LIB/src/testing/ssr-host.component.ts`, `README.md`
  - Objetivo: cards com os tokens do tema, luz e inclinação só com mouse.
  - Validacao: "Pronto de cada item". Testes de botão dentro do card, toque, retorno em até 300 ms e brilho sem capturar cliques.
  - Subtarefa Jira: SCRUM-3889
  - Estado: pending

- [ ] `TASK-007 [US-002]` Criar `PakiStarBorder` em `COMP/star-border/`.
  - Título Jira: Borda animada: StarBorder
  - Tipo: implementation
  - Ownership: sdd-implementer
  - Requisitos: `FR-001` a `FR-005`, `FR-008`, `FR-010` a `FR-012`, `NFR-002`, `NFR-004`, `NFR-006`, `NFR-007`
  - Criterios: `AC-020`, `AC-021`
  - Dependencias: `TASK-006`
  - Arquivos provaveis: `COMP/star-border/paki-star-border.{ts,spec.ts}`, `COMP/star-border/paki-star-border-styles.{ts,scss}`, `COMP/index.ts`, `LIB/src/stories/star-border.stories.ts`, `LIB/src/testing/ssr-host.component.ts`, `README.md`
  - Objetivo: luz no contorno, com `span` decorativo e estilo carregado sob demanda.
  - Validacao: "Pronto de cada item". Testes de raio preservado, foco visível, elemento desabilitado, elemento sem filhos, `paki-button` em carregamento e falta de `@property`.
  - Subtarefa Jira: SCRUM-3890
  - Estado: pending

**Checkpoint**: os cinco itens de interação funcionam isolados, sem mudar os itens da fase 2. Validações passam.

## Fase 4 - US-003 (P3)

**Objetivo**: aplicar fundo decorativo atrás do conteúdo.  
**Teste independente**: usar os dois fundos em uma seção com texto e botão.

### Testes

Incluídos em cada tarefa.

### Implementacao

- [ ] `TASK-008 [US-003]` Criar `PakiAurora` em `COMP/aurora/`.
  - Título Jira: Fundo Aurora
  - Tipo: implementation
  - Ownership: sdd-implementer
  - Requisitos: `FR-001` a `FR-005`, `FR-007`, `FR-010` a `FR-012`, `NFR-002` a `NFR-004`, `NFR-007`
  - Criterios: `AC-022`, `AC-023`
  - Dependencias: `TASK-007`
  - Arquivos provaveis: `COMP/aurora/paki-aurora.{ts,scss,spec.ts}`, `COMP/index.ts`, `LIB/src/stories/aurora.stories.ts`, `LIB/src/testing/ssr-host.component.ts`, `README.md`
  - Objetivo: gradientes fluidos sem capturar cliques, com opacidade máxima igual a `intensity`.
  - Validacao: "Pronto de cada item". Testes de cores, área sem altura, clique no conteúdo e pausa. O README informa o limite de contraste acima do padrão.
  - Subtarefa Jira: SCRUM-3891
  - Estado: pending

- [ ] `TASK-009 [US-003]` Criar `PakiParticles` em `COMP/particles/`.
  - Título Jira: Fundo de partículas
  - Tipo: implementation
  - Ownership: sdd-implementer
  - Requisitos: `FR-001` a `FR-005`, `FR-007`, `FR-009` a `FR-012`, `NFR-001` a `NFR-004`, `NFR-007`
  - Criterios: `AC-024` a `AC-026`
  - Dependencias: `TASK-008`
  - Arquivos provaveis: `COMP/particles/paki-particles.{ts,scss,spec.ts}`, `COMP/index.ts`, `LIB/src/stories/particles.stories.ts`, `LIB/src/testing/ssr-host.component.ts`, `README.md`
  - Objetivo: canvas com um preenchimento por quadro, limite de partículas e interação opcional.
  - Validacao: "Pronto de cada item". Testes de 200 e 80 partículas, zero quadros fora da tela e com aba oculta, `count` 0, `speed` 0, redimensionamento e troca de tema.
  - Subtarefa Jira: SCRUM-3892
  - Estado: pending

**Checkpoint**: os dois fundos funcionam atrás de texto e botão. Validações passam.

## Fase 5 - US-004 (P1)

**Objetivo**: provar o uso seguro dos 12 itens juntos.  
**Teste independente**: página de teste e stories conjuntas com os 12 itens.

### Testes

- [ ] `TASK-010 [US-004]` Verificar os 12 itens juntos em `LIB/src/ssr-hydration.spec.ts` e criar `LIB/src/stories/animations.stories.ts`.
  - Título Jira: Verificação conjunta: acessibilidade, SSR e contraste
  - Tipo: test
  - Ownership: sdd-implementer
  - Requisitos: `FR-003` a `FR-010`, `FR-012`, `FR-013`, `NFR-002` a `NFR-004`
  - Criterios: `AC-027` a `AC-034`, `AC-036` a `AC-038`
  - Dependencias: `TASK-009`
  - Arquivos provaveis: `LIB/src/ssr-render.spec.ts`, `LIB/src/ssr-hydration.spec.ts`, `LIB/src/testing/ssr-host.component.ts`, `LIB/src/animations.spec.ts`, `LIB/src/stories/animations.stories.ts`; correções nos arquivos dos itens
  - Objetivo: cobrir os 12 itens no servidor e na hidratação. Criar as stories `Componentes/Animacoes` com os exports `Todos` e `Contraste`.
  - Validacao: `npm run test`, `npm run build`, `npm run build-storybook`. Com movimento reduzido, zero animações em execução. Contraste medido nos dois temas e informado no retorno da tarefa.
  - Subtarefa Jira: SCRUM-3893
  - Estado: pending

**Checkpoint**: os 12 itens convivem sem erro, divergência de hidratação ou recurso retido.

## Fase 6 - US-005 (P1)

**Objetivo**: documentar, provar o tamanho do pacote e preparar a versão `0.8.0`.  
**Teste independente**: conferir stories, README, versão e resultado das validações.

### Implementacao

- [ ] `TASK-011 [US-005]` Criar `scripts/verify-treeshaking.mjs`, revisar o `README.md` e atualizar a versão para `0.8.0`.
  - Título Jira: Tree-shaking, documentação e versão 0.8.0
  - Tipo: documentation
  - Ownership: sdd-implementer
  - Requisitos: `FR-011`, `FR-013`, `FR-014`, `NFR-005`, `NFR-006`, `NFR-008`
  - Criterios: `AC-035`, `AC-039` a `AC-041`
  - Dependencias: `TASK-010`
  - Arquivos provaveis: `scripts/verify-treeshaking.mjs`, `package.json`, `LIB/package.json`, `package-lock.json`, `README.md`, `LIB/README.md`, `LIB/documentation.json`
  - Objetivo: script `npm run verify:treeshaking`. README com os 12 itens, limites de contraste, referência ao React Bits de David Haz e instalação `#v0.8.0`. Registrar que a tag `v0.8.0` sai do workflow `version_tag.yml` no push na `master`; ninguém a cria à mão.
  - Validacao: `npm ci`, `npm run test`, `npm run build`, `npm run verify:treeshaking`, `npm run build-storybook`. `dependencies` e `peerDependencies` sem mudança.
  - Subtarefa Jira: SCRUM-3894
  - Estado: pending

**Checkpoint**: entrega pronta para QA (controle de qualidade), na versão `0.8.0`.

## Evidencia visual (quando aplicavel)

A subtarefa de QA é criada à parte, por isso não há tarefa de QA aqui. Os 15 critérios visuais e a forma de captura estão em `plan.md`, seção "Evidencia visual": `AC-001`, `AC-003`, `AC-005`, `AC-007`, `AC-009`, `AC-012`, `AC-014`, `AC-016`, `AC-018`, `AC-020`, `AC-022`, `AC-024`, `AC-027`, `AC-036` e `AC-044`. O `AC-044` é capturado na `TASK-012`, antes do merge do PR antecipado.

## Testes E2E (quando exigidos)

Requer E2E: nao. Não há tarefas de E2E.

## Fase final - Polish e validacao

- [ ] Executar comandos do plano.
- [ ] Confirmar estrutura, documentacao e ausencia de overengineering.
- [ ] Quando houver requisito visual, confirmar evidencia oficial publicada e gate de QA satisfeito.
- [ ] Confirmar que o diff não inclui instrumentação SDD nem código derivado do React Bits.
- [ ] Após o merge, confirmar a tag `v0.8.0`.

## Contrato de cada tarefa

- Projeto: omitido (projeto único)
- Tipo: implementation | test | documentation | qa
- Ownership: agente responsavel
- Requisitos: `FR-*`, `NFR-*`
- Criterios: `AC-*`
- Dependencias: nenhuma
- Arquivos provaveis:
- Objetivo:
- Validacao:
- Subtarefa Jira: pendente
- Estado: pending

Cada tarefa deve ser pequena o suficiente para execucao sem redesenhar o plano. Nenhuma tarefa pode esconder decisao de produto.
<!-- sdd:section specs.tasks-template:end -->
