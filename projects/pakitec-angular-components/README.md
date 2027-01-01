# Pakitec Angular Components

Biblioteca Angular 22 com os componentes e tokens visuais reutilizáveis do Pakitec Amora.

## Uso

```bash
npm install pakitec-angular-components
```

Importe o tema global no `styles.scss` da aplicação:

```scss
@use 'pakitec-angular-components/styles/pakitec-theme';
```

Os componentes são standalone e podem ser importados diretamente:

```ts
import { PakiButton, PakiInput } from 'pakitec-angular-components';
```

## Animações

A biblioteca tem 12 animações próprias, sem dependências novas:

- Texto: `paki-split-text`, `paki-blur-text`, `paki-shiny-text`, `paki-gradient-text` e
  `paki-count-up`.
- Interação: `[pakiReveal]`, `paki-spotlight-card`, `[pakiMagnet]`, `paki-tilted-card` e
  `[pakiStarBorder]`.
- Fundos: `paki-aurora` e `paki-particles`.

Todas aceitam desativação e respeitam `prefers-reduced-motion: reduce`. O contraste mínimo é
garantido só com os padrões; sobre o `paki-particles`, só para `--color-text-primary`. O
React Bits, de David Haz, serve apenas como referência visual.

Entradas, padrões e limites estão no
[README do repositório](https://github.com/Pakitec/pakitec-angular-components#anima%C3%A7%C3%B5es).

## Storybook

```bash
npm run storybook
npm run build-storybook
```

O toolbar do Storybook permite alternar entre os temas claro e escuro.

## Componentes

- Badge
- Button
- Card
- Combobox
- Date
- Input
- Module tabs
- Page header
- Pagination
- Select
- Switch
- Textarea
