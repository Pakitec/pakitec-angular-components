import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';

import { PakiTiltedCard } from '../public-api';

const meta: Meta<PakiTiltedCard> = {
  title: 'Componentes/TiltedCard',
  component: PakiTiltedCard,
  decorators: [moduleMetadata({ imports: [PakiTiltedCard] })],
  args: {
    maxTilt: 10,
    scale: 1.02,
    glare: true,
    glareOpacity: 0.1,
    duration: 300,
    animationDisabled: false,
  },
  argTypes: {
    maxTilt: { control: { type: 'number', min: 0, max: 20, step: 1 } },
    scale: { control: { type: 'number', min: 1, max: 1.1, step: 0.01 } },
    glareOpacity: { control: { type: 'number', min: 0, max: 0.5, step: 0.05 } },
    duration: { control: { type: 'number', min: 0, max: 1000, step: 50 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiTiltedCard> = {
  render: (args) => ({
    props: args,
    template: `<div style="padding: 48px; max-width: 420px">
      <paki-tilted-card [maxTilt]="maxTilt" [scale]="scale" [glare]="glare"
        [glareOpacity]="glareOpacity" [duration]="duration" [animationDisabled]="animationDisabled">
        <div style="padding: 24px">
          <h3 style="margin-top: 0; color: var(--color-text-primary)">Plano profissional</h3>
          <p style="color: var(--color-text-secondary)">Agenda, lembretes e relatórios para a sua equipe.</p>
          <button type="button" style="padding: 10px 20px; border-radius: 8px; cursor: pointer;
            border: 1px solid var(--color-accent); background: var(--color-bg-surface);
            color: var(--color-text-primary)">Ver detalhes</button>
        </div>
      </paki-tilted-card>
    </div>`,
  }),
};
