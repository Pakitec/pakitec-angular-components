# Pakitec Angular Components

Biblioteca Angular 22 com os componentes e tokens visuais reutilizáveis do Pakitec Amora.

Catálogo visual: https://leonardoaa.github.io/pakitec-angular-components/

## Uso

```bash
npm install github:Pakitec/pakitec-angular-components#v0.3.1
```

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

## Storybook

```bash
npm run storybook
npm run build-storybook
```

O toolbar do Storybook permite alternar entre os temas claro e escuro.

## Componentes

- Badge
- Chart (linha e barras, SVG)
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
