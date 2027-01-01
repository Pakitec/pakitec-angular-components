import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';

import { PakiSpotlightCard } from '../public-api';

const meta: Meta<PakiSpotlightCard> = {
  title: 'Componentes/SpotlightCard',
  component: PakiSpotlightCard,
  decorators: [moduleMetadata({ imports: [PakiSpotlightCard] })],
  args: {
    spotlightColor: 'color-mix(in srgb, var(--color-accent) 15%, transparent)',
    spotlightSize: 300,
    duration: 200,
    animationDisabled: false,
  },
  argTypes: {
    spotlightColor: { control: 'text' },
    spotlightSize: { control: { type: 'number', min: 50, max: 800, step: 10 } },
    duration: { control: { type: 'number', min: 0, max: 1000, step: 50 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiSpotlightCard> = {
  render: (args) => ({
    props: args,
    template: `<div style="padding: 48px; max-width: 420px">
      <paki-spotlight-card [spotlightColor]="spotlightColor" [spotlightSize]="spotlightSize"
        [duration]="duration" [animationDisabled]="animationDisabled">
        <div style="padding: 24px">
          <h3 style="margin-top: 0; color: var(--color-text-primary)">Plano profissional</h3>
          <p style="color: var(--color-text-secondary)">Agenda, lembretes e relatórios para a sua equipe.</p>
          <button type="button" style="padding: 10px 20px; border-radius: 8px; cursor: pointer;
            border: 1px solid var(--color-accent); background: var(--color-bg-surface);
            color: var(--color-text-primary)">Ver detalhes</button>
        </div>
      </paki-spotlight-card>
    </div>`,
  }),
};
