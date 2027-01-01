# Pakitec Angular Components

Biblioteca Angular 22 com os componentes e tokens visuais reutilizáveis do Pakitec Amora.

Catálogo visual: https://leonardoaa.github.io/pakitec-angular-components/

## Uso

```bash
npm install github:Pakitec/pakitec-angular-components#v0.8.0
```

O workflow `.github/workflows/version_tag.yml` cria a tag no push para `master`, a partir da
versão do `package.json`. Ninguém cria a tag à mão.

O pacote é distribuído exclusivamente pelo GitHub. Fixe sempre uma tag de
versão; não use `master` como dependência.

Importe o tema global no `styles.scss` da aplicação:

```scss
@use 'pakitec-angular-components/styles/pakitec-theme';
```

Os componentes são standalone e podem ser importados diretamente:

```ts
import { PakiButton, PakiInput } from 'pakitec-angular-components';
```

## Ajuste por variável CSS

Defina a variável em `:root`, num ancestral ou no seletor do componente. Sem a
variável, o componente mantém a aparência padrão. O calendário do `paki-date`
abre fora do componente e não recebe variáveis de campo.

| Alvo | Variáveis |
| --- | --- |
| Foco global | `--paki-focus-outline`, `--paki-focus-outline-offset` |
| Botão | `--paki-button-{font-size,font-weight,min-height,padding,radius,gap,border-width,disabled-opacity,disabled-cursor}` |
| Botão, por variação (`primary`, `secondary`, `outline`, `ghost`, `danger`) | `--paki-button-<variação>-{bg,color,border-color,hover-bg,hover-border-color}` |
| Controle de `paki-input`, `paki-select`, `paki-textarea` e `paki-date` | `--paki-field-{bg,color,border-color,border-width,radius,font-size,font-weight,min-height,padding-block,padding-inline}` |
| Foco, erro e desabilitado do controle | `--paki-field-{focus-border-color,focus-shadow,focus-outline,error-color,disabled-bg,disabled-color,disabled-opacity}` |
| `paki-input` somente leitura | `--paki-field-readonly-{bg,color}` |
| Altura mínima do `paki-textarea` | `--paki-field-textarea-min-height` |
| Rótulo do campo | `--paki-field-label-{color,font-size,font-weight,letter-spacing,text-transform,gap}` |
| Dica e erro do campo | `--paki-field-hint-{color,font-size,font-weight}`, `--paki-field-error-{font-size,font-weight}` |
| Badge | `--paki-badge-{display,font-size,font-weight,padding,radius,gap,min-height,min-width,border-width}` |
| Badge, por tom | `--paki-badge-<tom>-{bg,color}`, `--paki-badge-<tom>-border-color` |
| Card | `--paki-card-{bg,border-color,border-width,radius,shadow,padding}` |
| Dialog | `--paki-dialog-{bg,color,border-color,border-width,radius,shadow,backdrop,divider-color,max-height,viewport-margin}` |
| Larguras do dialog | `--paki-dialog-width`, `--paki-dialog-width-sm`, `--paki-dialog-width-lg` |
| Partes do dialog | `--paki-dialog-{header-padding,title-font-size,title-font-weight,body-padding,body-font-size,actions-padding,actions-gap,actions-border-width,close-size,close-color,close-hover-bg}` |
| Page header | `--paki-page-header-{align,gap,margin-bottom,actions-gap,title-color,title-font-size,title-font-weight,title-letter-spacing,title-margin,subtitle-color,subtitle-font-size}` |
| Module tabs | `--paki-tabs-{margin-bottom,border-color,gap,color,hover-color,active-color,indicator-color,focus-color,font-size,font-weight,tab-display,tab-min-height,tab-padding}` |

## Input

- `type` aceita `text`, `email`, `password`, `search`, `number`, `currency`, `tel` e `time`.
- `readonly`, `inputmode` e `maxlength` repassam o comportamento ao campo nativo.
- `maxlength` conta os separadores da máscara e, em formulários, também valida o controle.
- `mask` aceita `cep`, `phone`, `cpf`, `cnpj` (só dígitos), `cnpj-alphanumeric`,
  `card` e `card-expiry`. O controle recebe o texto formatado. A máscara não valida o conteúdo.

## App shell

`paki-app-shell` monta o menu lateral (248 px), o cabeçalho (72 px) e o `<main>`.
Até 1023 px o menu vira gaveta. Requer o router do Angular.

```html
<paki-app-shell
  brand="Acme" brandImage="logo.png" brandRoute="/inicio" [items]="items"
  heading="Clientes" subheading="Cadastro" accountName="Loja Centro"
  accountDetail="ana@acme.test" footnote="versão 1.0" (logout)="confirmLogout()">
  <button pakiShellActions pakiIconButton icon="lua" label="Ativar tema escuro" bordered></button>
  <button pakiShellMenuFooter pakiButton variant="outline">Ajuda</button>
  <router-outlet />
</paki-app-shell>
```

- `items` aceita links (`label`, `route`, `icon`, `activeRoutes`), `{ group }` e `{ divider: true }`.
  Um link fica atual na própria rota, nas sub-rotas e em `activeRoutes`.
- `logout` só avisa: a aplicação confirma e encerra a sessão.
- `openMenu()` e `closeMenu()` controlam a gaveta. Chame `closeMenu()` antes de abrir
  um diálogo por um controle do rodapé do menu.
- Textos: `skipLabel`, `menuLabel`, `openMenuLabel`, `closeMenuLabel` e `logoutLabel`.
- Variáveis: `--paki-shell-menu-width`, `--paki-shell-header-height` e
  `--paki-shell-menu-active-color`.

## Badge e dialog

- `paki-badge` aceita também os tons `primary` e `outline` (neutro com borda).
- `paki-dialog` aceita `size`: `sm` (420 px), `md` (560 px, padrão) ou `lg` (800 px).
- `confirmLabel` cria os botões de confirmar e cancelar no rodapé. Use com
  `cancelLabel`, `confirmVariant` e o evento `confirmed`.
- `blocking` impede a dispensa por botão, Esc ou clique fora. A aplicação fecha
  o diálogo por `open`, ou a pessoa usa o botão de confirmar.

## Animações

A versão 0.8.0 traz 12 animações standalone. A implementação é própria, feita com CSS, Web
Animations API (WAAPI) e Canvas 2D. O React Bits, de David Haz, serve
só como referência visual: a biblioteca não inclui código dele.

| Item | Uso | Efeito |
| --- | --- | --- |
| `PakiSplitText` | `paki-split-text` | Texto por letra ou palavra |
| `PakiBlurText` | `paki-blur-text` | Texto de desfocado para nítido |
| `PakiShinyText` | `paki-shiny-text` | Brilho que atravessa o texto |
| `PakiGradientText` | `paki-gradient-text` | Gradiente em movimento no texto |
| `PakiCountUp` | `paki-count-up` | Contador animado |
| `PakiReveal` | `[pakiReveal]` | Revelação na rolagem |
| `PakiSpotlightCard` | `paki-spotlight-card` | Luz sob o cursor |
| `PakiMagnet` | `[pakiMagnet]` | Atração pelo cursor |
| `PakiTiltedCard` | `paki-tilted-card` | Inclinação 3D com brilho |
| `PakiStarBorder` | `[pakiStarBorder]` | Luz no contorno |
| `PakiAurora` | `paki-aurora` | Fundo em gradientes fluidos |
| `PakiParticles` | `paki-particles` | Fundo de partículas |

Regras comuns:

- Cada item aceita desativação e respeita `prefers-reduced-motion: reduce`.
- O HTML da renderização no servidor mostra o conteúdo legível.
- Nenhum item exige dependência nova. A aplicação recebe só o que importa (tree-shaking).

### Limites de contraste

A biblioteca garante contraste de 4,5:1 (3:1 em texto grande) nos temas claro e escuro, só com
os padrões. A garantia vale para o texto dos itens e o conteúdo das stories de animação.

- `paki-aurora`: vale para `--color-text-primary` e `--color-text-secondary`, com `intensity`
  até `0.15`.
- `paki-particles`: vale só para `--color-text-primary`.
- Com cores, opacidades ou intensidade próprias, confira o contraste na aplicação.
- Os botões de componentes existentes ficam fora da garantia. No tema escuro, o `paki-button`
  tem 4,47:1 na variação `primary` e cerca de 3,6:1 na `secondary`.

## Animações de texto

`paki-split-text` e `paki-blur-text` animam um texto em sequência, uma vez, quando 20%
dele (ou 20% da altura da janela) fica visível. As palavras não quebram no meio, o
leitor de tela lê o texto uma única vez e a cor é a do texto ao redor. Defina a
semântica na aplicação.

```ts
import { PakiBlurText, PakiSplitText } from 'pakitec-angular-components';
```

```html
<h1><paki-split-text text="Agenda da semana" /></h1>
<p><paki-blur-text text="Seu horário está confirmado" [blur]="12" /></p>
```

| Entrada | `paki-split-text` | `paki-blur-text` | Limites |
| --- | --- | --- | --- |
| `text` (obrigatória) | - | - | - |
| `splitBy` (`letter` ou `word`) | `letter` | `word` | - |
| `duration` (ms, por parte) | `500` | `700` | 0 a 3000; `0` não anima |
| `delay` (ms) | `0` | `0` | 0 a 10000 |
| `stagger` (ms entre partes) | `40` | `80` | 0 a 500; a soma não passa de 2000 |
| `offsetY` (px) | `16` | não existe | 0 a 100 |
| `blur` (px) | não existe | `8` | 0 a 20 |
| `animationDisabled` | `false` | `false` | - |

O texto aparece no estado final, sem animação, quando:

- o sistema pede movimento reduzido;
- o texto passa de 500 caracteres (emojis contam como um);
- o texto muda depois de exibido;
- o item já estava visível na hidratação, ou a aba está oculta;
- o navegador não tem suporte. Sem desfoque, o `paki-blur-text` usa só fade.

## Animações contínuas de texto

`paki-shiny-text` faz um brilho atravessar o texto. `paki-gradient-text` move um gradiente
dentro do texto. Os dois animam só com o item na tela e a aba visível, e o leitor de tela
lê o texto uma única vez.

```ts
import { PakiGradientText, PakiShinyText } from 'pakitec-angular-components';
```

```html
<h2><paki-shiny-text text="Novidades da semana" /></h2>
<h2><paki-gradient-text text="Plano profissional" [colors]="['#4338ca', '#155e75']" /></h2>
```

| Entrada (`paki-shiny-text`) | Padrão | Limites |
| --- | --- | --- |
| `text` (obrigatória) | - | - |
| `color` | `--color-text-secondary` | cor CSS |
| `shineColor` | `--color-text-primary` | cor CSS |
| `duration` (ms, uma passagem) | `3000` | 1500 a 20000 |
| `pause` (ms entre passagens) | `1000` | 0 a 20000 |
| `delay` (ms) | `0` | 0 a 10000 |
| `animationDisabled` | `false` | - |

| Entrada (`paki-gradient-text`) | Padrão | Limites |
| --- | --- | --- |
| `text` (obrigatória) | - | - |
| `colors` | destaque de texto, `--color-info-text`, destaque de texto | 2 a 6 cores |
| `duration` (ms, um ciclo) | `8000` | 3000 a 30000 |
| `delay` (ms) | `0` | 0 a 10000 |
| `animationDisabled` | `false` | - |

A cor de destaque de texto mistura 80% de `--color-accent` com 20% de
`--color-text-primary`. Uma cor inválida usa o padrão do tema; com menos de 2 cores
válidas, o gradiente usa o padrão, e acima de 6 valem as primeiras. O contraste é
garantido só com os padrões: com cores próprias, confira o contraste na aplicação.

Com movimento reduzido ou `animationDisabled`, o brilho vira texto sólido em `color` e o
gradiente fica parado. Sem suporte a gradiente em texto, o `paki-gradient-text` usa a cor
de destaque de texto, sólida, e o `paki-shiny-text` usa `color`.

## Contador animado

`paki-count-up` conta de `from` até `value` quando entra na tela, uma vez.

```ts
import { PakiCountUp } from 'pakitec-angular-components';
```

```html
<paki-count-up [value]="1234.5" [decimals]="2" prefix="R$ " />
```

| Entrada | Padrão | Limites |
| --- | --- | --- |
| `value` (obrigatória) | - | número finito, `null` ou `undefined` |
| `from` | `0` | número finito |
| `duration` (ms) | `2000` | 0 a 10000 |
| `delay` (ms) | `0` | 0 a 10000 |
| `decimals` | `0` | 0 a 6 |
| `prefix` | `''` | - |
| `suffix` | `''` | - |
| `locale` | `'pt-BR'` | inválido vira `'pt-BR'` |
| `useGrouping` (separador de milhar) | `true` | - |
| `animationDisabled` | `false` | - |

Um `value` vazio, não numérico ou infinito mostra `—`, sem prefixo e sufixo. Uma troca de
valor conta do número exibido até o novo; fora da tela, após a primeira contagem, o novo
valor aparece de imediato. Com `value` menor que `from`, a contagem é decrescente.

O valor final aparece de imediato com movimento reduzido, `animationDisabled`, aba oculta ou
`duration` igual a `0`. O leitor de tela lê só o valor final.

## Revelação e atração

`[pakiReveal]` revela um bloco quando ele entra na tela. `[pakiMagnet]` atrai o elemento
na direção do cursor próximo. As duas diretivas podem ficar no mesmo elemento.

```ts
import { PakiMagnet, PakiReveal } from 'pakitec-angular-components';
```

```html
<section pakiReveal revealEffect="left" [revealDelay]="200">Conteúdo</section>
<button type="button" pakiMagnet>Salvar</button>
```

| Entrada | Padrão | Limites |
| --- | --- | --- |
| `revealEffect` | `'up'` | `'fade'`, `'blur'`, `'up'`, `'down'`, `'left'`, `'right'` |
| `revealDuration` (ms) | `600` | 0 a 3000 |
| `revealDelay` (ms) | `0` | 0 a 10000 |
| `revealDistance` (px) | `24` | 0 a 100 |
| `revealBlur` (px, efeito `blur`) | `8` | 0 a 20 |
| `revealRepeat` | `false` | - |
| `revealDisabled` | `false` | - |

Todos os efeitos incluem fade. O nome indica a direção do movimento: `up` sobe até o lugar.
Com `revealRepeat`, o efeito repete após o bloco sair totalmente da tela. O foco do teclado
dentro do bloco mostra o estado final. O `transform` da aplicação é preservado. Nos efeitos
`left` e `right`, o elemento pai corta o excesso horizontal durante a animação.

| Entrada | Padrão | Limites |
| --- | --- | --- |
| `magnetStrength` (fração da distância ao centro) | `0.3` | 0 a 1 |
| `magnetRadius` (px além das bordas) | `80` | 0 a 200 |
| `magnetMaxOffset` (px) | `12` | 0 a 24 |
| `magnetDuration` (retorno, ms) | `300` | 0 a 1000 |
| `magnetDisabled` | `false` | - |

O efeito não muda o espaço ocupado nem impede o clique. O elemento fica parado quando está
desabilitado, em tela de toque ou com movimento reduzido. Elementos `inline`, como um link
sem `display: inline-block`, não se deslocam.

## Cards interativos

`PakiSpotlightCard` mostra uma luz sob o cursor. `PakiTiltedCard` inclina em 3D, com brilho.
Os dois recebem qualquer conteúdo e usam os tokens do tema.

```ts
import { PakiSpotlightCard, PakiTiltedCard } from 'pakitec-angular-components';
```

```html
<paki-spotlight-card [spotlightSize]="400">Conteúdo</paki-spotlight-card>
<paki-tilted-card [maxTilt]="6" [glare]="false">Conteúdo</paki-tilted-card>
```

| Entrada de `paki-spotlight-card` | Padrão | Limites |
| --- | --- | --- |
| `spotlightColor` | `--color-accent` com 15% de opacidade | cor CSS |
| `spotlightSize` (diâmetro, px) | `300` | 50 a 800 |
| `duration` (aparecer e sumir, ms) | `200` | 0 a 1000 |
| `animationDisabled` | `false` | - |

| Entrada de `paki-tilted-card` | Padrão | Limites |
| --- | --- | --- |
| `maxTilt` (graus) | `10` | 0 a 20 |
| `scale` | `1.02` | 1 a 1.1 |
| `glare` | `true` | - |
| `glareOpacity` | `0.1` | 0 a 0.5 |
| `duration` (retorno, ms) | `300` | 0 a 1000 |
| `animationDisabled` | `false` | - |

Os efeitos só ocorrem com mouse ou caneta. Em tela de toque, com movimento reduzido ou com
`animationDisabled`, o card fica comum. A luz e o brilho não capturam cliques. Os cards não têm
espaçamento interno; aplique-o no conteúdo. O contraste mínimo vale para os padrões; cores e
opacidades próprias são responsabilidade da aplicação.

## Borda animada

`[pakiStarBorder]` faz um ponto de luz percorrer o contorno de um botão, card ou outro
elemento. A borda segue o raio e o tamanho do elemento.

```ts
import { PakiStarBorder } from 'pakitec-angular-components';
```

```html
<button type="button" pakiStarBorder [starBorderDuration]="4000">Assinar</button>
```

| Entrada | Padrão | Limites |
| --- | --- | --- |
| `starBorderColor` | `--color-accent` | cor CSS |
| `starBorderDuration` (uma volta, ms) | `6000` | 2000 a 30000 |
| `starBorderDelay` (ms) | `0` | 0 a 10000 |
| `starBorderThickness` (px) | `2` | 1 a 6 |
| `starBorderDisabled` | `false` | - |

A luz anima só com o elemento na tela e a aba visível. A borda fica parada e discreta com
movimento reduzido, `starBorderDisabled`, elemento desabilitado ou navegador sem `@property`.

No navegador, a diretiva anexa um `span` decorativo ao elemento. Um elemento com
`position: static` recebe `position: relative`. Regras CSS como `:last-child` e `:empty`
passam a considerar o `span`. Elementos sem filhos, como `input` e `img`, ficam originais.
Aplique a diretiva a um elemento `block` ou `inline-block` que tenha o próprio raio.

## Fundo Aurora

`paki-aurora` mostra gradientes fluidos atrás do conteúdo projetado. O tamanho segue o
conteúdo ou o tamanho definido pela aplicação; uma área sem altura não mostra decoração.

```ts
import { PakiAurora } from 'pakitec-angular-components';
```

```html
<paki-aurora>
  <h2>Plano profissional</h2>
  <button type="button">Ver detalhes</button>
</paki-aurora>
```

| Entrada | Padrão | Limites |
| --- | --- | --- |
| `colors` | `--color-accent`, `--info-500`, `--color-accent-tint` | 2 a 5 cores |
| `duration` (ms, um ciclo) | `12000` | 6000 a 60000 |
| `intensity` (opacidade máxima da decoração) | `0.15` | 0 a 0.6 |
| `animationDisabled` | `false` | - |

A decoração não captura cliques e o leitor de tela a ignora. Uma cor inválida é ignorada;
com menos de 2 cores válidas, valem as cores padrão, e acima de 5 valem as primeiras.

A animação ocorre só com o item na tela e a aba visível. Com movimento reduzido ou
`animationDisabled`, os gradientes ficam parados.

O contraste mínimo vale para `--color-text-primary` e `--color-text-secondary` com as cores
e a intensidade padrão. Com `intensity` acima de `0.15` ou com cores próprias, o contraste
não é garantido: confira na aplicação.

## Fundo de partículas

`paki-particles` mostra partículas flutuantes atrás do conteúdo projetado. O tamanho segue o
conteúdo ou o tamanho definido pela aplicação; uma área sem tamanho não desenha.

```ts
import { PakiParticles } from 'pakitec-angular-components';
```

```html
<paki-particles [interactive]="true">
  <h2>Plano profissional</h2>
</paki-particles>
```

| Entrada | Padrão | Limites |
| --- | --- | --- |
| `count` | `60` | 0 a 200; até 80 com largura menor que 600 px |
| `color` | `--color-accent` | cor CSS |
| `size` (diâmetro máximo, px) | `3` | 1 a 6 |
| `speed` (px por segundo) | `20` | 0 a 60 |
| `opacity` | `0.5` | 0 a 1 |
| `interactive` (fogem do cursor, raio de 100 px) | `false` | - |
| `animationDisabled` | `false` | - |

A decoração não captura cliques e o leitor de tela a ignora. Partículas sobrepostas não acumulam
opacidade. Uma cor inválida usa a cor padrão do tema.

A animação ocorre só com o item na tela e a aba visível. Com movimento reduzido,
`animationDisabled` ou `speed` igual a `0`, as partículas ficam paradas. A interação funciona só
com mouse ou caneta. Sem suporte a `canvas`, aparece só o conteúdo.

O contraste mínimo vale só para `--color-text-primary` com a cor e a opacidade padrão. Para outros
textos, cores ou opacidades, confira o contraste na aplicação.

## Storybook

```bash
npm run storybook
npm run build-storybook
```

O toolbar do Storybook permite alternar entre os temas claro e escuro.

## Componentes

- Aurora (fundo em gradientes fluidos)
- Badge
- Blur text (texto de desfocado para nítido)
- Gradient text (gradiente em movimento no texto)
- Magnet (atração pelo cursor)
- Particles (fundo de partículas)
- Reveal (revelação na rolagem)
- Shiny text (brilho que atravessa o texto)
- Spotlight card (luz sob o cursor)
- Star border (luz no contorno)
- Tilted card (inclinação 3D com brilho)
- Split text (texto por letra ou palavra)
- Chart (linha e barras, SVG)
- Count up (contador animado)
- Data table (ordenação, carregando, vazio; vira cartões em telas estreitas)
- Dialog
- Document viewer (PDF e imagem)
- Filter chips
- Button
- Card
- Combobox
- Date
- Input
- Module tabs
- Page header
- Period picker
- Pagination
- Select
- Switch
- Textarea
- Timeline
- Icon (ícones SVG de traço, catálogo `PAKI_ICONS`)
- Icon button
- Checkbox
- Radio group
- Swatch picker (escolha de cor por amostras)
- Alert
- Spinner
- Steps
- App shell (menu lateral ou gaveta, cabeçalho e conteúdo)
