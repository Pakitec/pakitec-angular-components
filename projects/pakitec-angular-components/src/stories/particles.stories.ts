import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';

import { PakiParticles } from '../public-api';

const meta: Meta<PakiParticles> = {
  title: 'Componentes/Particles',
  component: PakiParticles,
  decorators: [moduleMetadata({ imports: [PakiParticles] })],
  args: {
    count: 60,
    color: 'var(--color-accent, #4f46e5)',
    size: 3,
    speed: 20,
    opacity: 0.5,
    interactive: false,
    animationDisabled: false,
  },
  argTypes: {
    count: { control: { type: 'number', min: 0, max: 200, step: 10 } },
    color: { control: 'text' },
    size: { control: { type: 'number', min: 1, max: 6, step: 1 } },
    speed: { control: { type: 'number', min: 0, max: 60, step: 5 } },
    opacity: { control: { type: 'number', min: 0, max: 1, step: 0.05 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiParticles> = {
  render: (args) => ({
    props: args,
    template: `<paki-particles [count]="count" [color]="color" [size]="size" [speed]="speed"
        [opacity]="opacity" [interactive]="interactive" [animationDisabled]="animationDisabled">
      <div style="padding: 64px 32px; text-align: center; color: var(--color-text-primary)">
        <h2 style="margin-top: 0">Plano profissional</h2>
        <p>Agenda, lembretes e relatórios para a sua equipe.</p>
        <button type="button" style="padding: 10px 20px; border-radius: 8px; cursor: pointer;
          border: 1px solid var(--color-accent); background: var(--color-bg-surface);
          color: var(--color-text-primary)">Ver detalhes</button>
      </div>
    </paki-particles>`,
  }),
};
