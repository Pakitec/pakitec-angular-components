import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';

import {
  PakiAurora,
  PakiBlurText,
  PakiCountUp,
  PakiGradientText,
  PakiMagnet,
  PakiParticles,
  PakiReveal,
  PakiShinyText,
  PakiSplitText,
  PakiSpotlightCard,
  PakiStarBorder,
  PakiTiltedCard,
} from '../public-api';

// Botão nativo: os botões `primary` e `secondary` da biblioteca não provam o contraste.
const BUTTON = `style="padding: 10px 20px; border-radius: 8px; cursor: pointer;
  border: 1px solid var(--color-border-default); background: var(--color-bg-surface);
  color: var(--color-text-primary)"`;
const PAGE = 'display: grid; gap: 24px; padding: 24px; grid-template-columns: repeat(2, 1fr)';
const BLOCK = 'padding: 24px';

const meta: Meta = {
  title: 'Componentes/Animacoes',
  decorators: [
    moduleMetadata({
      imports: [
        PakiSplitText,
        PakiBlurText,
        PakiShinyText,
        PakiGradientText,
        PakiCountUp,
        PakiReveal,
        PakiSpotlightCard,
        PakiMagnet,
        PakiTiltedCard,
        PakiStarBorder,
        PakiAurora,
        PakiParticles,
      ],
    }),
  ],
  parameters: { layout: 'fullscreen' },
};
export default meta;

/** Os 12 itens na mesma página, com os padrões. */
export const Todos: StoryObj = {
  render: () => ({
    template: `<main style="${PAGE}">
      <h2><paki-split-text text="SplitText: agenda da semana" /></h2>
      <h2><paki-blur-text text="BlurText: horário confirmado" /></h2>
      <h2><paki-shiny-text text="ShinyText: novidades da semana" /></h2>
      <h2><paki-gradient-text text="GradientText: plano profissional" /></h2>
      <h2>CountUp: <paki-count-up [value]="1234.5" [decimals]="2" prefix="R$ " /></h2>
      <section pakiReveal style="${BLOCK}">
        <p>Reveal: o bloco aparece quando entra na tela.</p>
      </section>
      <paki-spotlight-card>
        <div style="${BLOCK}">
          <p>SpotlightCard: passe o cursor sobre o card.</p>
          <button type="button" ${BUTTON}>Ver agenda</button>
        </div>
      </paki-spotlight-card>
      <div style="${BLOCK}; text-align: center">
        <button type="button" pakiMagnet ${BUTTON}>Magnet: salvar agenda</button>
      </div>
      <paki-tilted-card>
        <div style="${BLOCK}">
          <p>TiltedCard: o card inclina com o cursor.</p>
          <button type="button" ${BUTTON}>Ver plano</button>
        </div>
      </paki-tilted-card>
      <div style="${BLOCK}">
        <button type="button" pakiStarBorder ${BUTTON}>StarBorder: assinar plano</button>
      </div>
      <paki-aurora>
        <div style="${BLOCK}">
          <p>Aurora: fundo decorativo atrás do conteúdo.</p>
          <button type="button" ${BUTTON}>Ver detalhes</button>
        </div>
      </paki-aurora>
      <paki-particles>
        <div style="${BLOCK}">
          <p>Particles: partículas atrás do conteúdo.</p>
          <button type="button" ${BUTTON}>Ver relatórios</button>
        </div>
      </paki-particles>
    </main>`,
  }),
};

/**
 * Texto em tamanho normal sobre cada item, com os padrões, para medir o contraste nos dois
 * temas. Sobre o PakiParticles, a garantia cobre só `--color-text-primary`.
 */
export const Contraste: StoryObj = {
  render: () => ({
    template: `<main style="${PAGE}; color: var(--color-text-primary)">
      <p><paki-split-text text="SplitText: texto na cor do bloco ao redor." /></p>
      <p style="color: var(--color-text-secondary)">
        <paki-blur-text text="BlurText: texto secundário do bloco ao redor." />
      </p>
      <p><paki-shiny-text text="ShinyText: brilho sobre o texto secundário." /></p>
      <p><paki-gradient-text text="GradientText: gradiente com as cores do tema." /></p>
      <p>CountUp: <paki-count-up [value]="1234.5" [decimals]="2" prefix="R$ " /></p>
      <section pakiReveal style="${BLOCK}">
        <p style="color: var(--color-text-secondary)">Reveal: texto revelado na rolagem.</p>
      </section>
      <paki-spotlight-card>
        <div style="${BLOCK}">
          <p>SpotlightCard: texto principal sob a luz.</p>
          <p style="color: var(--color-text-secondary)">Texto secundário sob a luz.</p>
        </div>
      </paki-spotlight-card>
      <div style="${BLOCK}">
        <button type="button" pakiMagnet ${BUTTON}>Magnet: texto do botão</button>
      </div>
      <paki-tilted-card>
        <div style="${BLOCK}">
          <p>TiltedCard: texto principal sob o brilho.</p>
          <p style="color: var(--color-text-secondary)">Texto secundário sob o brilho.</p>
        </div>
      </paki-tilted-card>
      <div style="${BLOCK}">
        <button type="button" pakiStarBorder ${BUTTON}>StarBorder: texto do botão</button>
      </div>
      <paki-aurora>
        <div style="${BLOCK}">
          <p>Aurora: texto principal sobre os gradientes.</p>
          <p style="color: var(--color-text-secondary)">Texto secundário sobre os gradientes.</p>
        </div>
      </paki-aurora>
      <paki-particles>
        <div style="${BLOCK}">
          <p>Particles: texto principal sobre as partículas.</p>
        </div>
      </paki-particles>
    </main>`,
  }),
};
