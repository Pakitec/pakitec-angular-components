import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';

import { PakiButton, PakiStarBorder } from '../public-api';

const meta: Meta<PakiStarBorder> = {
  title: 'Componentes/StarBorder',
  component: PakiStarBorder,
  decorators: [moduleMetadata({ imports: [PakiButton, PakiStarBorder] })],
  args: {
    starBorderColor: 'var(--color-accent)',
    starBorderDuration: 6000,
    starBorderDelay: 0,
    starBorderThickness: 2,
    starBorderDisabled: false,
  },
  argTypes: {
    starBorderColor: { control: 'text' },
    starBorderDuration: { control: { type: 'number', min: 2000, max: 30000, step: 500 } },
    starBorderDelay: { control: { type: 'number', min: 0, max: 10000, step: 100 } },
    starBorderThickness: { control: { type: 'number', min: 1, max: 6, step: 1 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiStarBorder> = {
  render: (args) => ({
    props: args,
    template: `<div style="padding: 48px; display: grid; gap: 32px; justify-items: start">
      <button type="button" pakiButton variant="outline" pakiStarBorder
        [starBorderColor]="starBorderColor" [starBorderDuration]="starBorderDuration"
        [starBorderDelay]="starBorderDelay" [starBorderThickness]="starBorderThickness"
        [starBorderDisabled]="starBorderDisabled">Assinar plano</button>
      <div pakiStarBorder
        [starBorderColor]="starBorderColor" [starBorderDuration]="starBorderDuration"
        [starBorderDelay]="starBorderDelay" [starBorderThickness]="starBorderThickness"
        [starBorderDisabled]="starBorderDisabled"
        style="padding: 24px; width: 320px; height: 140px; overflow: visible; resize: both;
          border-radius: 24px; border: 1px solid var(--color-border-default);
          background: var(--color-bg-surface); color: var(--color-text-primary)">
        Plano profissional com agenda e lembretes.
      </div>
    </div>`,
  }),
};
