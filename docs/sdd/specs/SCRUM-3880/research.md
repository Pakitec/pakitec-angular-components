# Pesquisa tecnica SCRUM-3880

<!-- sdd:section specs.research-template:start -->
Base: HEAD com a mesma árvore da `origin/master` (`b23b493`, 0.7.0). `LIB` = `projects/pakitec-angular-components`.

## Arquivos e simbolos relevantes

| Caminho | Papel |
| --- | --- |
| `LIB/src/public-api.ts` | Exporta `lib/components/index` e `lib/models/page-metadata`. |
| `LIB/src/lib/components/index.ts` | Lista de exports. Os 12 itens entram aqui. |
| `LIB/ng-package.json` | Um único ponto de entrada. Destino `dist/pakitec-angular-components`. Copia `src/styles`. |
| `LIB/tsconfig.lib.json`, `tsconfig.lib.prod.json`, `tsconfig.spec.json` | Build em modo `partial`. O build exclui só `*.spec.ts`. |
| `LIB/src/styles/pakitec-theme.scss` | Tokens, tema escuro (`:root[data-theme='dark']`) e estilos globais de `.paki-button`. |
| `LIB/src/stories/*.stories.ts` | Uma story por componente, título `Componentes/<Nome>`. |
| `LIB/.storybook/{main,preview}.ts` | Framework `@storybook/angular-vite`, compodoc, seletor de tema, a11y em `todo`. |
| `LIB/documentation.json` | Versionado. O compodoc o regenera no build do Storybook. |
| `package.json` (raiz) | `exports`, `files`, `sideEffects: ["**/*.scss"]`, `prepare: npm run build`. |
| `README.md` (raiz) | Documentação principal. `LIB/README.md` é curto e vai para o `dist`. |
| `.github/workflows/version_tag.yml` | Cria a tag `v<versão>` em cada push na `master`. |
| `.github/workflows/deploy_storybook_pages.yml` | Node 22: `npm ci`, testes, build e Storybook. |

### Distribuição

- O Git não versiona `dist/` (`.gitignore`; `git ls-files dist` vazio).
- A aplicação instala `github:Pakitec/pakitec-angular-components#vX`. O npm instala as `devDependencies` do clone, roda `prepare` e empacota `dist/`.
- Consequência: um conflito de `peerDependencies` nas `devDependencies` pode quebrar a instalação da aplicação.
- O `package.json` da raiz aponta para `fesm2022`, `types` e `src/styles`. Os itens novos não pedem mudança em `exports`.
- A versão muda em `package.json`, `LIB/package.json` e `package-lock.json`.
- A tag `v0.8.0` sai sozinha após o merge. O `README.md` ainda cita `#v0.3.1`.

## Arquitetura e padroes existentes

- Componentes standalone, `ChangeDetectionStrategy.OnPush`, `input()`, `output()`, `computed`, `inject()`.
- Pasta `components/<nome>/paki-<nome>.ts|scss|spec.ts`. Classe `Paki<Nome>`.
- SCSS por componente com variáveis `--paki-<componente>-*` e fallback no token do tema.
- Diretiva existente: `PakiButton` (`button[pakiButton], a[pakiButton]`). O estilo dela fica no tema global.
- Movimento reduzido: hoje só `@media (prefers-reduced-motion: reduce)` em SCSS.
- Acesso ao navegador: `inject(DOCUMENT)`, `defaultView?.matchMedia?.()` e limpeza com `DestroyRef` (`paki-app-shell.ts`). `paki-toast-container.ts` usa o mesmo padrão com `MutationObserver`.
- O projeto não tem `zone.js`. A biblioteca já roda zoneless nos testes.
- `paki-card` usa `--color-bg-surface`, `--color-border-subtle`, `--radius-md`, `--shadow-card`. Os cards novos devem usar os mesmos tokens.
- A regra Controller/Repository do template Angular não se aplica: os itens não têm dados remotos.

### Recomendações de desenho

1. **Base interna comum** (não exportada): sinal de movimento reduzido (`matchMedia` + `change`), `hover: hover` e `pointer: fine`, observador de visibilidade, `visibilitychange`, leitura de cor do tema.
2. **Estado final como padrão**: o template renderiza o estado final. O cliente só esconde ou anima depois de confirmar navegador, preferência e suporte. Atende SSR, JavaScript desligado e navegador sem recurso.
3. **Hidratado x criado no navegador**: o Angular não expõe isso por componente. No servidor, o host recebe um atributo (por exemplo `data-paki-ssr`). O construtor do cliente lê o atributo. Sem ele, o item pode preparar o estado inicial antes da primeira pintura.
4. **Gatilho dos 20%**: `threshold` do `IntersectionObserver` mede só a fração do alvo. A regra "20% do item ou 20% da janela" pede vários limiares e compara `intersectionRect.height` com `min(0,2 x alvo, 0,2 x janela)`.
5. **Zoneless e zone.js**: registrar `requestAnimationFrame` e `pointermove` com `NgZone.runOutsideAngular`. Escrever quadros direto no DOM. Usar Signals só para mudança de estado.
6. **Diretivas sem SCSS**: `[pakiReveal]`, `[pakiMagnet]` e `[pakiStarBorder]` não têm `styleUrl`. Reveal e Magnet usam WAAPI (Web Animations API) e estilos inline. StarBorder precisa de CSS (ver riscos).
7. **Composição**: Magnet usa a propriedade `translate`, para preservar o `transform` da aplicação. Reveal não deve animar a mesma propriedade no mesmo elemento sem `composite: 'add'`.
8. **Texto**: separar com `Intl.Segmenter` só no cliente e só quando for animar. Texto completo em elemento oculto visualmente; partes com `aria-hidden`.
9. **CountUp**: calcular por tempo decorrido, não por quadro. O leitor de tela lê um elemento oculto com o valor final.
10. **Partículas**: desenhar todas em um único caminho e um único `fill()`. A opacidade não acumula onde há sobreposição.
11. **Aurora**: aplicar `intensity` como opacidade do contêiner da decoração. As camadas não somam acima do limite.

## Testes e comandos atuais

- `npm run test` = `ng test`, builder `@angular/build:unit-test`, Vitest 4.1.11 com jsdom 28.1.0.
- Linha de base medida em cópia no scratchpad: 36 arquivos e 212 testes passam.
- `LIB/vitest.config.ts` serve só ao addon do Storybook. O `ng test` não o usa; as stories não rodam como teste no CI.
- `npm run build` e `npm run build-storybook`. O Storybook não foi validado nesta pesquisa.

### O que o jsdom não tem (verificado)

| Recurso | Situação | Como testar |
| --- | --- | --- |
| `IntersectionObserver`, `ResizeObserver` | ausentes | Fake controlável. |
| `matchMedia` | ausente | Fake com `change`. Sem o fake, todo item fica estático. |
| `Element.animate`, `getAnimations` | ausentes | Fake que registra `cancel`, `pause`, `finish`. |
| `canvas.getContext` | retorna `null` e avisa "Not implemented" | Fake de contexto 2D. |
| `CSS.supports` | ausente | Fake; o código trata a ausência como sem suporte. |
| `requestAnimationFrame`, `PointerEvent`, `Intl.Segmenter` | presentes | `vi.useFakeTimers` para quadros. |

Os fakes ficam em arquivo de apoio fora do `public-api`. Se o arquivo usar `vi`, ele precisa sair do `tsconfig.lib.json`; um nome `*.spec.ts` sem testes falha a suíte.

`AC-033` e `AC-034`: espiar `requestAnimationFrame`, `add/removeEventListener`, `disconnect` e `Animation.cancel`. Para animação CSS, conferir `animation-play-state: paused`.

### SSR e hidratação (`AC-029`)

- Instalado: Angular 22.1.3, `@angular/build` 22.1.5. `@angular/ssr` e `@angular/platform-server` ausentes.
- `@angular/platform-server`: usar exatamente `22.1.3`. Ele exige `peerDependencies` exatas do `core`, `common`, `compiler` e `platform-browser`. `^22.1.0` resolveria `22.3.x` e causaria `ERESOLVE`.
- `@angular/ssr`: usar `~22.1.5` (peers `^22.0.0`; casa com `@angular/build`). Atualizar o `package-lock.json`.
- Verificado: o builder respeita o comentário `// @vitest-environment node` em um spec; `window` e `document` ficam indefinidos. Assim o teste roda dentro de `npm run test`, sem script novo.
- Proposta em dois specs:
  1. Ambiente `node`: `renderApplication` com os 12 itens. Falha se algum item tocar `window` ou `document` global. Confere o texto legível no HTML.
  2. Ambiente jsdom: renderiza no servidor, injeta o HTML e o `ng-state` no `document` e chama `bootstrapApplication` com `provideClientHydration()`. Confere zero erros `NG05xx`, os mesmos nós antes e depois e `ngDevMode.hydratedComponents`.
- Não verificado: `renderApplication` e a hidratação em jsdom, porque os pacotes não estão instalados. A primeira tarefa da fase deve provar isso.
- `renderApplication` vem do `platform-server`. O teste não precisa do `@angular/ssr`; ele entra por decisão do Jira.

### Tree-shaking (`AC-035`)

- Método provado no scratchpad: aplicação mínima, builder `@angular/build:application` com `optimization: true`, importando só `PakiCard` do `dist`.
- Resultado na base: `main.js` de 107 kB; `paki-card` aparece; `paki-chart`, `paki-app-shell`, `paki-toast`, `paki-select`, `paki-button` e `paki-data-table` não aparecem. O `fesm2022` único não impede o tree-shaking.
- Proposta: script próprio (por exemplo `npm run verify:treeshaking`), após o build. Ele gera a aplicação em pasta temporária e falha se `main.js` contiver um seletor, atributo ou classe CSS dos 12 itens.
- Conferir também que `dependencies` e `peerDependencies` não mudam. O `package-lock.json` já tem `react` e `express` como transitivos de ferramentas; a verificação deve olhar o pacote gerado, não o lock.
- Risco: constante ou registro com efeito colateral no topo de um arquivo novo fica no pacote de todos. Evitar código no topo do módulo.

## Integracoes e dados

- Sem HTTP, persistência ou dados pessoais.
- Dependências de execução: nenhuma nova. CSS, WAAPI e Canvas 2D atendem os 12 itens.
- Canvas não entende `var(--x)`. Ler a cor resolvida com `getComputedStyle` de um elemento e reler na troca de tema (`MutationObserver` em `data-theme`).
- Aplicação sem o tema importado não tem os tokens. Prever fallback nos `var()`.

### Tokens confirmados

| Token | Claro | Escuro |
| --- | --- | --- |
| `--color-accent` | `#4f46e5` | `#6366f1` |
| `--info-500` | `#0891b2` | `#0891b2` (sem sobrescrita) |
| `--color-accent-tint` | `#eef0ff` | `#1e2033` |
| `--color-info-text` | `#155e75` | `#a5f3fc` |
| `--color-text-primary` | `#12131a` | `#f2f3f7` |
| `--color-text-secondary` | `#5b5e6b` | `#9498ab` |
| `--color-text-faint` | `#8a8da0` | `#6b6e80` |
| `--color-bg-page` / `--color-bg-surface` | `#f7f8fa` / `#fff` | `#0b0d12` / `#15171f` |

Todos os tokens citados na spec existem.

### Contraste calculado (menor valor entre página e superfície)

| Caso | Claro | Escuro | Situação |
| --- | --- | --- | --- |
| ShinyText (texto secundário) | 6,07 | 6,25 | passa |
| GradientText (destaque até `info-text`) | 6,84 | 5,45 | passa |
| Aurora 0,15, texto secundário | 4,85 | 5,24 | passa |
| Aurora 0,6, texto secundário | 2,23 | 2,47 | falha; é escolha da aplicação |
| Partículas 0,5, texto primário | 7,73 | 8,43 | passa |
| Partículas com 3 sobreposições (alfa 0,875) | 3,74 | 4,81 | falha no claro se a opacidade acumular |
| Spotlight 20%, secundário sobre superfície | 4,74 | 5,02 | passa |
| Spotlight 20%, secundário sobre `bg-page` | 4,49 | 5,58 | falha no claro, se o card usar o fundo da página |
| Spotlight 20%, destaque de texto sobre superfície | 5,92 | 4,38 | falha no escuro |

## Alternativas consideradas

| Alternativa | Decisão |
| --- | --- |
| Ponto de entrada secundário (`pakitec-angular-components/animations`) | Não. O tree-shaking já atende, e a spec pede a API pública atual. Exigiria novo `exports`. |
| `@angular/animations` | Não. Seria nova dependência de execução. |
| GSAP, Motion, OGL, three | Proibidos pela spec; sem necessidade técnica. |
| Só CSS (`animation-timeline: view()`) para entradas | Não. Suporte desigual entre navegadores e sem "uma vez". |
| SplitText e BlurText em CSS com atraso por parte | Viável e simples. WAAPI facilita finalizar de imediato e cancelar. |
| `@property` com gradiente cônico no StarBorder | Viável com alternativa estática. `offset-path` é a outra opção. |
| Estilo do StarBorder no tema global | Não recomendado: exige o tema e pesa em quem não usa o item. |
| Componente interno sem template, `ViewEncapsulation.None`, criado sob demanda para carregar o SCSS | Recomendado para o StarBorder. Mantém tree-shaking. |
| `_CdkPrivateStyleLoader` do CDK | Não. API privada. |
| Teste de tree-shaking só com `esbuild` | Não. Sem o linker do Angular, o resultado não representa a aplicação. |

## Riscos tecnicos

1. **Hidratação**: estrutura diferente entre servidor e cliente causa erro. `Intl.Segmenter` e `Intl.NumberFormat` dependem do ICU (International Components for Unicode) de cada lado. Separar o texto só após a renderização.
2. **SSR**: acesso a `window`, `matchMedia`, `IntersectionObserver` ou canvas no construtor ou em `computed` quebra o servidor. Usar `afterNextRender` ou `isPlatformBrowser`.
3. **Piscada**: conteúdo criado no navegador pode aparecer pronto e sumir antes de animar.
4. **StarBorder**: o elemento extra ou pseudo-elemento pode pedir `position: relative`, conflitar com `.paki-button--loading::after` e não funciona em elementos sem filhos (`input`, `img`).
5. **Desempenho**: desfoque por letra em texto longo, Aurora com `filter: blur` em área grande, um `pointermove` global por Magnet e redesenho do canvas em telas de alta densidade. Compartilhar ouvintes e limitar `devicePixelRatio` a 2.
6. **Zoneless**: aplicação com zone.js sofre detecção de mudanças por quadro se o código não sair da zona.
7. **Acessibilidade**: texto oculto mais partes `aria-hidden` duplica o texto na cópia e no `textContent`. Gradiente e brilho usam texto transparente; prever `forced-colors` e impressão.
8. **Temas**: `--color-accent-tint` quase some sobre o fundo nos dois temas, e a Aurora depende das outras duas cores. `--color-accent` escuro sobre superfície dá 4,00: serve para decoração, não para texto.
9. **Stories e `AC-036`**: o `paki-button` atual no escuro dá 4,47 (branco sobre `#6366f1`); a variação `secondary` dá cerca de 3,6. A spec proíbe mudar componentes existentes. Evitar esses botões nas stories ou registrar a exceção.
10. **Instalação por GitHub**: versão errada do `platform-server` quebra o `npm install` das aplicações.

### Inconsistências e pontos da spec para decidir com o Léo

1. **Magnet e Reveal no mesmo elemento**: os Edge Cases exigem convivência; as duas animações disputam posição. Definir a regra do item 7 acima.
2. **"20% do item ou da janela"**: viável, mas não com um `threshold` simples.
3. **`locale` inválido vira `pt-BR`**: `Intl` aceita uma tag bem formada e desconhecida e usa o idioma do sistema. Validar com `Intl.NumberFormat.supportedLocalesOf`.
4. **`value: number` obrigatório com "vazio ou não numérico"**: o tipo precisa aceitar `null` e `undefined`.
5. **Texto "lido uma única vez" x "exibido como texto"**: `aria-label` não vale em elemento sem papel. Usar o texto oculto visualmente.
6. **"Sem cursor" em aparelho híbrido** (mouse e toque): decidir por evento, com `pointerType`, além da media query.
7. **"Toque: efeitos de hover desligados (7, 8, 9, 12)"** está coerente; `interactive` do item 12 precisa da mesma checagem.
8. **Aurora com `intensity` até 0,6**: não garante contraste; o README precisa informar (`NFR-003` já permite).
9. **Contraste do Spotlight**: os padrões falham nos casos da tabela acima. Definir que o card usa `--color-bg-surface` e que o texto de destaque não entra no card, ou reduzir a opacidade para 16% e recalcular.
10. **Particles "em todos os quadros"**: só se garante com o preenchimento único (item 10 do desenho).
11. **`@angular/ssr`**: o teste não o usa. Entra só para cumprir a decisão do Jira.
12. **`AC-027` no QA**: a evidência visual precisa emular `prefers-reduced-motion` no navegador (`page.emulateMedia`).

## Lacunas

- SSR e hidratação com `platform-server` não foram executados.
- Não medi desempenho nem consumo de quadros dos fundos.
- Não validei `build-storybook` nem os navegadores mínimos que a biblioteca suporta; o repositório não declara `browserslist`.
- A tabela "Comportamento por item" aguarda aprovação do Léo.

Licença: esta pesquisa não acessou o React Bits nem o código dele.

## Revisao 2: falha do CI na `master`

Fatos verificados pelo agente principal (a pesquisa das animações não mudou).

- Execução com falha: https://github.com/Pakitec/pakitec-angular-components/actions/runs/53015402957. Falharam os 4 testes de `toast/paki-toast-container.dialog.spec.ts`. O build e o Storybook não rodaram.
- Causa: o `beforeEach` de `dialog/paki-dialog.spec.ts` (linhas 15 a 22) atribui `HTMLDialogElement.prototype.showModal` e `close` e não restaura. O builder usa `isolate: false`.
- Efeito: com o stub vazado, `isModalOpen` usa `matches(':modal')`, que retorna falso no jsdom.
- Reprodução: `VITEST_MAX_WORKERS=1 npx ng test --watch=false --include='**/paki-dialog.spec.ts' --include='**/paki-toast-container.dialog.spec.ts'` gera 4 falhas. Só o spec de toast passa.
- A suíte completa local passa (36 arquivos). Portanto, `npm run test` verde não basta como prova.
- O stub já existia em `dd904ec`. Hipótese não provada: os specs novos mudaram a distribuição entre os workers.
- `deploy_storybook_pages.yml` roda testes, build e Storybook no push na `master`. `version_tag.yml` não recria a tag `v0.7.0`, que já existe.
- A story `Componentes/Toast` > `OverModalDialog` usa um `<dialog>` nativo, não um `paki-dialog`. Ela não prova sozinha o critério 9.

Somente registre conclusoes sustentadas por evidencia do repositorio ou documentacao referenciada.
<!-- sdd:section specs.research-template:end -->
