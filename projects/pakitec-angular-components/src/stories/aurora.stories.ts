import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';

import { PakiAurora } from '../public-api';

const meta: Meta<PakiAurora> = {
  title: 'Componentes/Aurora',
  component: PakiAurora,
  decorators: [moduleMetadata({ imports: [PakiAurora] })],
  args: {
    duration: 12000,
    intensity: 0.15,
    animationDisabled: false,
  },
  argTypes: {
    // Sem valor inicial, a story usa as cores padrão do item.
    colors: { control: 'object' },
    duration: { control: { type: 'number', min: 6000, max: 60000, step: 1000 } },
    intensity: { control: { type: 'number', min: 0, max: 0.6, step: 0.05 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiAurora> = {
  render: (args) => ({
    props: args,
    template: `<paki-aurora ${args.colors ? '[colors]="colors"' : ''} [duration]="duration"
        [intensity]="intensity" [animationDisabled]="animationDisabled">
      <div style="padding: 64px 32px; text-align: center">
        <h2 style="margin-top: 0; color: var(--color-text-primary)">Plano profissional</h2>
        <p style="color: var(--color-text-secondary)">Agenda, lembretes e relatórios para a sua equipe.</p>
        <button type="button" style="padding: 10px 20px; border-radius: 8px; cursor: pointer;
          border: 1px solid var(--color-accent); background: var(--color-bg-surface);
          color: var(--color-text-primary)">Ver detalhes</button>
      </div>
    </paki-aurora>`,
  }),
};
