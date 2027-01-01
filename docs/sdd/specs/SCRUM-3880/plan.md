# Plano tecnico SCRUM-3880

<!-- sdd:section specs.plan-template:start -->
## Resumo

Primeiro, a entrega corrige o CI (integração contínua) da `master` em um PR (pull request) antecipado (fase 0, `TASK-012`). Depois, a biblioteca ganha 12 animações próprias em Angular, na versão `0.8.0`. As animações seguem três fases: texto (itens 1 a 5), interações (6 a 10) e fundos (11 e 12).

**Pré-condição das animações (`TASK-001` a `TASK-011`)**: o Léo aprova a seção "Comportamento por item" da `spec.md`, e a `TASK-012` está mesclada na `master`. Mudança posterior em gatilho, entrada, padrão ou limite exige nova aprovação. A `TASK-012` não depende dessa aprovação.

Nas referências abaixo, `LIB` = `projects/pakitec-angular-components`.

## Constitution Check

Avaliado antes do desenho. Resultado: **PASS**.

- Padroes por stack lidos: `docs/constitution.md` e `docs/sdd/templates/angular.md`.
- Arquitetura existente preservada: componentes standalone, `OnPush`, `input()`, `inject()`, Signals, pasta `LIB/src/lib/components/<nome>/` e API pública única.
- Seguranca, testes e qualidade atendidos: TypeScript estrito, sem `any`, `*.spec.ts` ao lado do arquivo testado, `npm run test` e `npm run build`.
- Controller e Repository não se aplicam: os itens não têm dados remotos nem estado de fluxo. O estado é visual e local.
- Desvios justificados abaixo, em "Complexity Tracking".

## Contexto tecnico

- Runtime/stack: biblioteca Angular 22.1, `ng-packagr`, Vitest 4 com jsdom, Storybook 10 (`@storybook/angular-vite`). Os testes rodam sem `zone.js`.
- Dependencias: nenhuma nova de execução. Em `devDependencies`: `@angular/platform-server` exatamente `22.1.3` e `@angular/ssr` `~22.1.5`.
- Dados/storage: nenhum. Os dados são as entradas e o conteúdo projetado.
- Auth/permissoes: não se aplica.
- Plataformas: navegadores atuais e SSR (renderização no servidor) com hidratação. O repositório não declara `browserslist`; cada recurso ausente leva ao estado final.
- Restricoes:
  - Somente CSS, WAAPI (Web Animations API) e Canvas 2D. Sem WebGL, three ou OGL.
  - Implementação própria. Ninguém lê, copia ou traduz código ou shaders do React Bits, nem acessa o repositório ou o site. O README cita David Haz. Se algo derivado for necessário, o trabalho para e o Léo é consultado.
  - Componentes existentes não mudam.
  - A correção do CI parte da `origin/master` (referência `b23b493`, 0.7.0). As animações partem da `origin/master` atualizada, já com o merge da correção.
  - O componente de toast e os testes de toast não mudam.
  - As modificações não commitadas de instrumentação SDD ficam fora da entrega: `.claude/`, `AGENTS.md`, `.gitignore`, `docs/sdd/.instrumentation.json`, `docs/sdd/templates/`, `docs/sdd/specs/_templates/` e `docs/sdd/specs/README.md`. Nenhum commit usa `git add -A`.

## Arquitetura e abordagem

### Fase 0: correção do CI (`US-006`, `TASK-012`)

**Causa**: o `beforeEach` de `LIB/src/lib/components/dialog/paki-dialog.spec.ts` substitui `showModal` e `close` em `HTMLDialogElement.prototype` e não restaura. O builder usa `isolate: false`. O stub vaza para `toast/paki-toast-container.dialog.spec.ts` no mesmo worker (processo de teste), e 4 testes falham.

**Correção**: muda só `paki-dialog.spec.ts`.

1. Antes de substituir, o teste guarda o descritor de `showModal` e de `close` (`Object.getOwnPropertyDescriptor`).
2. Em um `afterEach` (ao lado do `beforeEach`), o teste devolve o descritor original com `Object.defineProperty`.
3. Quando o ambiente não tinha a propriedade, o teste a remove (`Reflect.deleteProperty`). Atribuir `undefined` não basta.

Os testes atuais do diálogo não mudam. O diff não tem `skip`, `only` nem teste removido.

**Branch e PR antecipado**:

- Branch nova a partir da `origin/master`, por exemplo `fix/SCRUM-3880-isolamento-testes-dialogo`.
- Preferir um `git worktree` separado. Assim os documentos SDD e a instrumentação não commitada ficam fora do PR.
- O PR tem destino `master` e contém só `paki-dialog.spec.ts`. Sem bump de versão.
- O build do Storybook regenera `LIB/documentation.json`. Descartar essa mudança antes do commit.
- O Léo aprova e mescla.

**Validação antes de abrir o PR** (`npm run test` verde sozinho não basta):

1. Antes da correção, executar a reprodução e registrar as 4 falhas: `VITEST_MAX_WORKERS=1 npx ng test --watch=false --include='**/paki-dialog.spec.ts' --include='**/paki-toast-container.dialog.spec.ts'`.
2. Depois da correção, a mesma reprodução passa.
3. `VITEST_MAX_WORKERS=1 npm run test`
4. `npm run test`
5. `npm run build`
6. `npm run build-storybook`

**Depois do merge**: o workflow `.github/workflows/deploy_storybook_pages.yml` executa no push na `master`. O link dessa execução, com testes, build e deploy do Storybook verdes, comprova o `AC-043` (critério 8 do Jira). Se a execução falhar, o trabalho para e a causa é analisada antes de qualquer outra mudança.

**Prova do `AC-044` antes do merge**: ver "Evidencia visual". O `ng test` usa jsdom, que não tem top layer (camada superior do navegador). Por isso o critério exige navegador real.

### Base comum interna

A base fica em `LIB/src/lib/internal/motion/` e não entra na API pública. Nenhum arquivo dela executa código no topo do módulo, para preservar o tree-shaking.

| Arquivo | Responsabilidade |
| --- | --- |
| `reduced-motion.ts` | Signal de movimento reduzido (`matchMedia` e `change`). Sem leitura, vale reduzido. |
| `fine-pointer.ts` | `hover: hover` e `pointer: fine`, mais a checagem de `pointerType` por evento. |
| `in-view.ts` | `IntersectionObserver` com vários limiares. Aplica a regra "20% do item ou 20% da janela". |
| `continuous-activity.ts` | Informa se o item está na tela e a aba está visível. |
| `frame-loop.ts` | `requestAnimationFrame` fora da zona, com pausa e retomada sem salto. |
| `render-origin.ts` | Distingue item hidratado de item criado no navegador, pelo atributo `data-paki-ssr`. |
| `theme-color.ts` | Valida cor, resolve `var()` e observa a troca de `data-theme`. |
| `input-limits.ts` | Aplica padrão e limites a números. |

Regras de desenho válidas para os 12 itens:

1. O template renderiza o estado final. O item só esconde ou anima no navegador, depois de confirmar preferência e suporte. Isso atende SSR, JavaScript desligado e navegador sem recurso.
2. Acesso ao navegador acontece em `afterNextRender` ou depois de `isPlatformBrowser`.
3. Quadros e `pointermove` rodam com `NgZone.runOutsideAngular` e escrevem direto no DOM. Signals registram só mudança de estado.
4. Item de entrada hidratado com qualquer parte visível permanece no estado final. Item fora da tela ou criado no navegador anima ao entrar.
5. Com a aba oculta, entradas e contagens vão ao estado final.
6. `DestroyRef` cancela animações, quadros, timers, observers e listeners.
7. Cada `var()` de token tem valor de reserva, para aplicação sem o tema importado.

### Desenho por item

| Itens | Técnica | Decisões |
| --- | --- | --- |
| SplitText, BlurText | WAAPI | `Intl.Segmenter` só no cliente. Palavras não quebram. Texto completo oculto visualmente e partes com `aria-hidden`. Intervalo efetivo respeita a soma de 2000 ms. Sem `Segmenter` ou `animate`, estado final. |
| ShinyText | WAAPI sobre gradiente recortado no texto | A pausa entra como deslocamento (`offset`) do quadro-chave. Sem suporte, texto sólido. |
| GradientText | CSS | `@supports` para gradiente em texto. Prevê `forced-colors` e impressão. |
| CountUp | `frame-loop` | Calcula por tempo decorrido. O leitor de tela lê só o valor final. `locale` validado com `Intl.NumberFormat.supportedLocalesOf`. Dígitos com largura fixa. |
| Reveal | WAAPI | Anima `opacity`, `filter` e `transform` com `composite: 'add'`. `focusin` conclui a animação. |
| Magnet | Propriedade CSS `translate` | Não usa `transform`, por isso convive com Reveal. Um `pointermove` compartilhado por todas as instâncias. Mede a posição sem o deslocamento atual. |
| SpotlightCard | CSS com variáveis de posição | Luz atrás do conteúdo, sem capturar cliques. Fundo `--color-bg-surface`. |
| TiltedCard | CSS `transform` 3D | O hóspede recebe o cursor; um elemento interno inclina. Brilho com `aria-hidden` e `pointer-events: none`. |
| StarBorder | CSS com `@property` e gradiente cônico | A diretiva anexa um `span` decorativo no navegador. Um componente interno sem template carrega o SCSS sob demanda. Sem `@property`, borda parada. Elemento sem filhos (`input`, `img`) fica original. |
| Aurora | Gradientes radiais em CSS | Anima só `transform`, sem `filter: blur`. `intensity` é a opacidade do contêiner da decoração. |
| Particles | Canvas 2D | Um caminho e um `fill()` por quadro. `devicePixelRatio` limitado a 2. `ResizeObserver` e releitura de cor na troca de tema. |

A "cor de destaque de texto" é `color-mix(in srgb, var(--color-accent) 80%, var(--color-text-primary))`.

### Arquivos a alterar

- `LIB/src/lib/components/dialog/paki-dialog.spec.ts`: restauração do protótipo (`TASK-012`, PR antecipado).
- `package.json`: `devDependencies`, script `verify:treeshaking` e versão `0.8.0`.
- `package-lock.json`: dependências novas e versão.
- `LIB/package.json`: versão `0.8.0`. `dependencies` e `peerDependencies` não mudam.
- `LIB/tsconfig.lib.json`: exclui `src/testing/**`. Conferir se `tsconfig.lib.prod.json` herda a exclusão.
- `LIB/src/lib/components/index.ts`: exporta os 12 itens.
- `README.md`: seção de animações, referência ao React Bits e versão da instalação (`#v0.8.0`).
- `LIB/README.md`: resumo curto das animações.
- `LIB/documentation.json`: regenerado pelo `build-storybook`.

### Arquivos a criar

- `LIB/src/lib/internal/motion/*.ts` e respectivos `*.spec.ts`: base comum.
- `LIB/src/lib/components/{split-text,blur-text,shiny-text,gradient-text,count-up,reveal,spotlight-card,magnet,tilted-card,star-border,aurora,particles}/paki-<nome>.ts` e `.spec.ts`; `.scss` quando o item tem estilo. Diretivas não usam `styleUrl`.
- `LIB/src/lib/components/star-border/paki-star-border-styles.ts` e `.scss`: estilo sob demanda, sem export.
- `LIB/src/testing/motion-fakes.ts`: fakes de `matchMedia`, observers, `Element.animate`, canvas e `CSS.supports`.
- `LIB/src/testing/ssr-host.component.ts`: página de teste com os itens.
- `LIB/src/ssr-render.spec.ts` e `LIB/src/ssr-hydration.spec.ts`: prova de SSR e hidratação.
- `LIB/src/stories/<nome>.stories.ts` (12 arquivos) e `LIB/src/stories/animations.stories.ts` (visão conjunta).
- `scripts/verify-treeshaking.mjs`: prova de tree-shaking.

## Contratos e dados

A API pública exporta as classes abaixo. Entradas, tipos, padrões e limites seguem a seção "Comportamento por item" da `spec.md`, sem variação. Cada entrada tem TSDoc.

| Classe | Seletor |
| --- | --- |
| `PakiSplitText` | `paki-split-text` |
| `PakiBlurText` | `paki-blur-text` |
| `PakiShinyText` | `paki-shiny-text` |
| `PakiGradientText` | `paki-gradient-text` |
| `PakiCountUp` | `paki-count-up` |
| `PakiReveal` | `[pakiReveal]` |
| `PakiSpotlightCard` | `paki-spotlight-card` |
| `PakiMagnet` | `[pakiMagnet]` |
| `PakiTiltedCard` | `paki-tilted-card` |
| `PakiStarBorder` | `[pakiStarBorder]` |
| `PakiAurora` | `paki-aurora` |
| `PakiParticles` | `paki-particles` |

As diretivas aceitam o atributo sem valor (`<div pakiReveal>`). Não há saídas (`output`), persistência nem requisições. O texto usa interpolação, nunca `innerHTML`.

### Evidencia visual (opcional)

A issue tem requisito de frontend. O orquestrador declara em `workflow.visualEvidence.criteria`, antes das capturas, os 15 critérios da `spec.md`:

`AC-001`, `AC-003`, `AC-005`, `AC-007`, `AC-009`, `AC-012`, `AC-014`, `AC-016`, `AC-018`, `AC-020`, `AC-022`, `AC-024`, `AC-027`, `AC-036` e `AC-044`.

O `AC-044` é capturado antes do merge do PR antecipado. Os outros 14 são capturados no QA das animações.

#### Captura do `AC-044` (toast sobre `paki-dialog` modal)

A story `Componentes/Toast` > `OverModalDialog` usa um `<dialog>` nativo. Ela não prova o critério. A captura usa uma story temporária, **não commitada**, com um `paki-dialog` real. O PR antecipado continua só com a correção.

Passos (executados pelo `sdd-visual-qa`, na branch do PR antecipado, em Chromium):

1. Criar `LIB/src/stories/tmp-ac044.stories.ts` com o código abaixo.
2. Executar `npm run storybook` e abrir `iframe.html?id=temporario-ac044--dialogo-com-toast&viewMode=story&globals=theme:light`, com viewport 1280 x 720.
3. Clicar em "Abrir diálogo" e depois em "Mostrar toast".
4. Conferir: o `dialog` atende `matches(':modal')` e contém `paki-toast-container`.
5. Conferir: no centro do botão "Fechar" do toast, `document.elementFromPoint` retorna esse botão.
6. Capturar o PNG oficial com o diálogo e o toast visíveis.
7. Clicar no botão "Fechar" do toast com clique real do mouse (sem `force` e sem `click()` por script). Conferir que o toast some e que o diálogo continua aberto.
8. Apagar o arquivo temporário e conferir com `git status` que ele não entra em commit.

```ts
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { Component, inject, signal } from '@angular/core';

import { PakiDialog, PakiToastContainer, PakiToastService } from '../public-api';

@Component({
  selector: 'paki-ac044-demo',
  imports: [PakiDialog, PakiToastContainer],
  template: `
    <button type="button" (click)="open.set(true)">Abrir diálogo</button>
    <paki-toast-container />
    <paki-dialog heading="Diálogo modal" [(open)]="open">
      <button type="button" (click)="show()">Mostrar toast</button>
    </paki-dialog>
  `,
})
class Ac044Demo {
  readonly open = signal(false);
  private readonly toast = inject(PakiToastService);

  show(): void {
    // Toast de erro não fecha sozinho, o que dá tempo para capturar e clicar.
    this.toast.error('Horário indisponível', 'Escolha outro período.');
  }
}

const meta: Meta = { title: 'Temporario/AC044', decorators: [moduleMetadata({ imports: [Ac044Demo] })] };
export default meta;

export const DialogoComToast: StoryObj = { render: () => ({ template: '<paki-ac044-demo />' }) };
```

**Opção, a critério do Léo**: commitar a demonstração como story permanente em `toast.stories.ts`. O plano não a adota, porque o PR antecipado deve conter só a correção.

**Se o `AC-044` falhar** (toast invisível, cortado ou sem clique): parar. Não alterar o componente. Consultar o Léo com a evidência `failure` antes de qualquer mudança e antes do merge.

#### Capturas das animações

Preparação comum:

- Fonte: Storybook (`npm run storybook`, porta 6006, ou `storybook-static` servido localmente).
- Endereço: `iframe.html?id=<id>&viewMode=story&globals=theme:light` (ou `theme:dark`). Valores de entrada podem ir em `&args=`.
- Viewport: 1280 x 720, desktop.
- Animação em andamento: pausar em um instante fixo com `document.getAnimations()` (`pause()` e `currentTime`). Isso torna a captura determinística.
- Stories de card, magnet e fundos têm conteúdo de demonstração sem `paki-button` nas variações `primary` e `secondary`.

| Critério | Story (id) | Como capturar | O que a imagem prova |
| --- | --- | --- | --- |
| `AC-001` | `componentes-splittext--playground` | Recarregar e pausar no meio da sequência. | Parte das letras no lugar, parte subindo. |
| `AC-003` | `componentes-blurtext--playground` | Recarregar e pausar no meio. | Palavras nítidas e desfocadas na mesma imagem. |
| `AC-005` | `componentes-shinytext--playground` | Pausar com a faixa sobre o meio do texto. | Brilho visível e texto legível. |
| `AC-007` | `componentes-gradienttext--playground` | Pausar em um instante do ciclo. | Gradiente com as cores do tema no texto. |
| `AC-009` | `componentes-countup--playground` (`value` 1234.5, `decimals` 2, `prefix` `R$ `) | Esperar o fim da contagem. | Texto `R$ 1.234,50`. |
| `AC-012` | `componentes-reveal--playground` | Recarregar, pausar no meio e conferir o estado final. | Bloco surgindo com o efeito. |
| `AC-014` | `componentes-spotlightcard--playground` | Posicionar o mouse dentro do card. | Luz sob o cursor. |
| `AC-016` | `componentes-magnet--playground` | Posicionar o mouse a menos de 80 px do botão. Medir o `translate` (até 12 px). | Botão deslocado, comparado à marca da posição original na story. |
| `AC-018` | `componentes-tiltedcard--playground` | Posicionar o mouse perto de um canto do card. | Inclinação 3D e brilho. |
| `AC-020` | `componentes-starborder--playground` | Pausar com o ponto de luz sobre um canto. | Luz no contorno arredondado. |
| `AC-022` | `componentes-aurora--playground` | Capturar com conteúdo, nos temas claro e escuro. | Gradientes atrás do texto legível. |
| `AC-024` | `componentes-particles--playground` | Capturar com conteúdo. | Partículas atrás do texto legível. |
| `AC-027` | `componentes-animacoes--todos` | `page.emulateMedia({ reducedMotion: 'reduce' })` antes de abrir. Conferir zero animações em `running`. Captura de página inteira. | Os 12 itens em estado final ou versão estática. |
| `AC-036` | `componentes-animacoes--contraste` | Duas capturas: `theme:light` e `theme:dark`. Medir o contraste das cores aplicadas. | Texto dos 12 itens com 4,5:1, ou 3:1 em texto grande. |

Os ids dependem do título da story (`Componentes/<Nome>` e `Componentes/Animacoes`). O build mantém esses títulos.

- Manifesto em `evidence/SCRUM-3880/manifest.json`, com os campos do contrato de evidência.
- Somente PNG oficial de até 10 MB vai ao Jira. A publicação retorna só metadados.

### Testes E2E (opcional)

Requer E2E: nao.

## Seguranca e privacidade

- Sem rede, persistência, cookies ou dados pessoais.
- Preferência de movimento e tipo de ponteiro são lidos no navegador e não são guardados.
- Texto e cores recebidos nunca viram HTML. Cores passam por validação antes do uso.
- Evidências: leitura por caminho seguro em `evidence/SCRUM-3880/`, com conferência de SHA-256, tamanho e MIME. Nenhum retorno expõe Base64. As capturas usam só conteúdo fictício.
- Licença: ver "Restricoes".

## Observabilidade

A biblioteca não coleta telemetria nem escreve no console. A falta de um recurso do navegador leva ao estado final, sem erro. O diagnóstico vem dos testes, do teste de SSR e hidratação e do script de tree-shaking.

## Etapas de implementacao

0. Correção do CI (`TASK-012`): correção, validações, `AC-044`, PR antecipado, merge pelo Léo e CI verde na `master`. Checkpoint `US-006`.
0.1. Pré-condições das animações: aprovação do Léo e branch do card atualizada a partir da `origin/master` já com a correção.
1. Fundação: dependências, base comum, fakes e prova de SSR e hidratação (`TASK-001`).
2. Fase de texto (`TASK-002` a `TASK-004`). Checkpoint `US-001`.
3. Fase de interações (`TASK-005` a `TASK-007`). Checkpoint `US-002`.
4. Fase de fundos (`TASK-008` e `TASK-009`). Checkpoint `US-003`.
5. Verificação transversal (`TASK-010`). Checkpoint `US-004`.
6. Publicação: tree-shaking, documentação, versão e validações (`TASK-011`). Checkpoint `US-005`.

As tarefas são sequenciais, porque compartilham `index.ts`, `README.md` e a página de teste de SSR.

## Estrategia de testes

- Unitários por item: estados, limites, movimento reduzido (inclusive troca durante o uso), desativação, leitura acessível, ausência de recurso e limpeza.
- Limpeza e pausa (`AC-033`, `AC-034`): espiar `requestAnimationFrame`, `add/removeEventListener`, `disconnect` e `Animation.cancel`. Em CSS, conferir `animation-play-state: paused`.
- Desempenho (`NFR-001`, `NFR-002`): contar arcos por quadro (no máximo 200, ou 80 abaixo de 600 px) e quadros agendados fora da tela ou com aba oculta (zero).
- Piscar (`NFR-004`): conferir que nenhum quadro-chave alterna visibilidade em repetição.
- SSR (`ssr-render.spec.ts`, ambiente `node`): `renderApplication` com todos os itens. O teste falha se um item tocar `window` ou `document` global e confere o texto legível.
- Hidratação (`ssr-hydration.spec.ts`, ambiente jsdom): injeta o HTML e o `ng-state` e inicia com `provideClientHydration()`. Confere zero erros `NG05xx`, mesmos nós antes e depois e `ngDevMode.hydratedComponents`.
- `AC-029` vale na renderização de teste. Os testes entram em `npm run test`, sem script novo.
- Validações finais:
  - `npm ci`
  - `npm run test`
  - `npm run build`
  - `npm run verify:treeshaking`
  - `npm run build-storybook`
- Tree-shaking (`AC-035`): o script compila uma aplicação mínima que importa só `PakiCard` do `dist`. Ele falha se o `main.js` tiver seletor, atributo ou classe dos 12 itens, ou dependência pesada. Confirma a presença de `paki-card` como controle. Remove a pasta temporária ao terminar.

## Rollout e rollback

- Rollout:
  - São dois PRs para `master`, no mesmo card.
  - Primeiro, o PR antecipado, só com a correção do CI, sem nova versão. A tag `v0.7.0` já existe e o workflow `version_tag.yml` não a recria.
  - Depois, um segundo PR, só para as animações, com as três fases. Merge parcial das animações não é permitido. Só esse PR leva a versão `0.8.0`.
  - O workflow `.github/workflows/version_tag.yml` cria a tag `v0.8.0` no push na `master`, a partir da versão do `package.json` raiz. Ninguém cria a tag à mão.
  - O push também dispara a publicação do Storybook (`deploy_storybook_pages.yml`).
  - As aplicações adotam a versão quando mudam a referência para `#v0.8.0`.
- Rollback:
  - PR antecipado: reverter o merge. Não há versão nem efeito no pacote; o CI volta a falhar.
  - Antes do merge: descartar a branch.
  - Animações, depois do merge: reverter o merge e publicar `0.8.1`. O workflow não recria uma tag existente.
  - Aplicações voltam para `#v0.7.0`. Não há migração de dados.

## Riscos e mitigacoes

| Risco | Mitigação |
| --- | --- |
| `platform-server` e hidratação em jsdom não foram testados. | A `TASK-001` prova antes dos itens. Se falhar, o build para e volta ao plano. |
| Versão errada do `platform-server` quebra o `npm install` das aplicações. | Versão exata `22.1.3` e `npm ci` limpo na validação. |
| Hidratação divergente por ICU (biblioteca de internacionalização) diferente. | Separar texto só no cliente. |
| Conteúdo criado no navegador aparece e some antes de animar. | Preparar o estado inicial antes da primeira pintura, quando não há `data-paki-ssr`. |
| StarBorder conflita com estilos do elemento. | `span` próprio, sem pseudo-elemento no hóspede. `position: relative` só quando a posição é `static`. |
| Desfoque por letra e fundos grandes pesam. | Limite de 500 caracteres, sem `filter: blur` na Aurora, um preenchimento no canvas. |
| Contraste falha com cores ou opacidades altas. | Garantia só com os padrões. O README informa o limite. |
| `paki-button` no tema escuro dá 4,47:1 e cerca de 3,6:1. | Stories novas não usam essas variações como prova. Componente existente não muda. |
| Worktree isolado parte da `master` e perde commits da branch do card. | O orquestrador confere a base de cada tarefa antes de delegar. Se faltar, delega no working tree da branch. |
| Outro spec também deixa estado global, e o CI continua vermelho. | Rodar a suíte completa com `VITEST_MAX_WORKERS=1`. Se falhar por outra causa, parar e reportar. |
| `npm test` passa localmente mesmo sem a correção. | A prova usa a reprodução com os dois arquivos no mesmo worker, antes e depois. |
| O deploy do Storybook falha após o merge por outra causa. | `build-storybook` validado antes do PR. Se falhar no CI, parar e analisar. |
| O toast não fica clicável sobre o `paki-dialog` no navegador real. | Capturar o `AC-044` antes do merge. Se falhar, parar e consultar o Léo. |
| A story temporária entra no PR. | Apagar após a captura e conferir o diff: só `paki-dialog.spec.ts`. |
| As animações partem de uma base sem a correção. | A `TASK-001` depende do merge da `TASK-012`. Conferir o commit na base antes de delegar. |
| A aprovação da tabela atrasa a correção do CI. | A aprovação vale só para `TASK-001` a `TASK-011`. |
| A ferramenta de captura não emula movimento reduzido. | O `sdd-visual-qa` usa `page.emulateMedia`. Sem esse recurso, `AC-027` fica bloqueado. |

## Complexity Tracking

| Desvio | Necessidade | Alternativa simples rejeitada |
| --- | --- | --- |
| Pasta `internal/motion` | Os 12 itens compartilham preferência, visibilidade, quadros e limpeza. | Repetir a lógica em cada item. |
| Componente interno só para estilo (StarBorder) | Carrega o SCSS sem pesar em quem não usa. | Estilo no tema global. |
| `@angular/ssr` sem uso pelo teste | Decisão registrada no Jira. | Omitir a dependência. |
| Controller e Repository ausentes | Não há dados remotos. | Camadas vazias. |

## Gate de execucao

A fase `READY_TO_BUILD` indica que o planejamento está completo. Ela não autoriza sozinha o início das animações.

Para a `TASK-012`:

1. `checklist.md` está aprovado, incluindo "Planning Quality".
2. A branch nova parte da `origin/master`.
3. `workflow.visualEvidence.criteria` lista os 15 critérios visuais.
4. A aprovação da seção "Comportamento por item" **não** é exigida.

Para as tarefas `TASK-001` a `TASK-011`:

1. **O Léo aprovou a seção "Comportamento por item" da `spec.md`.**
2. A `TASK-012` está mesclada na `master`, e o CI do merge terminou com sucesso.
3. A branch do card parte da `origin/master` atualizada, com esse merge.
4. As modificações de instrumentação SDD estão fora do escopo de commit.
<!-- sdd:section specs.plan-template:end -->
