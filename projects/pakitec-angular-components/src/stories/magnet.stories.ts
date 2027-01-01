import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiMagnet } from '../public-api';

const meta: Meta<PakiMagnet> = {
  title: 'Componentes/Magnet',
  component: PakiMagnet,
  args: {
    magnetStrength: 0.3,
    magnetRadius: 80,
    magnetMaxOffset: 12,
    magnetDuration: 300,
    magnetDisabled: false,
  },
  argTypes: {
    magnetStrength: { control: { type: 'number', min: 0, max: 1, step: 0.1 } },
    magnetRadius: { control: { type: 'number', min: 0, max: 200, step: 10 } },
    magnetMaxOffset: { control: { type: 'number', min: 0, max: 24, step: 1 } },
    magnetDuration: { control: { type: 'number', min: 0, max: 1000, step: 50 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiMagnet> = {
  render: (args) => ({
    props: args,
    // O contorno tracejado não se move: marca a posição original do botão.
    template: `<div style="padding: 120px; text-align: center">
      <span style="display: inline-block; border: 1px dashed currentColor; border-radius: 8px">
        <button type="button" pakiMagnet [magnetStrength]="magnetStrength"
          [magnetRadius]="magnetRadius" [magnetMaxOffset]="magnetMaxOffset"
          [magnetDuration]="magnetDuration" [magnetDisabled]="magnetDisabled"
          style="display: block; padding: 12px 24px; border-radius: 8px; cursor: pointer;
            border: 1px solid var(--color-accent, currentColor);
            background: var(--color-bg-surface, white); color: var(--color-text-primary, black)">
          Salvar agenda
        </button>
      </span>
      <p>O contorno tracejado marca a posição original.</p>
    </div>`,
  }),
};
