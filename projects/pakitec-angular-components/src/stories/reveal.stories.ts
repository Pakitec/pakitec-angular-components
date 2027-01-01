import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiReveal } from '../public-api';

const meta: Meta<PakiReveal> = {
  title: 'Componentes/Reveal',
  component: PakiReveal,
  args: {
    revealEffect: 'up',
    revealDuration: 600,
    revealDelay: 0,
    revealDistance: 24,
    revealBlur: 8,
    revealRepeat: false,
    revealDisabled: false,
  },
  argTypes: {
    revealEffect: { control: 'select', options: ['fade', 'blur', 'up', 'down', 'left', 'right'] },
    revealDuration: { control: { type: 'number', min: 0, max: 3000, step: 100 } },
    revealDelay: { control: { type: 'number', min: 0, max: 10000, step: 100 } },
    revealDistance: { control: { type: 'number', min: 0, max: 100, step: 4 } },
    revealBlur: { control: { type: 'number', min: 0, max: 20, step: 1 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiReveal> = {
  render: (args) => ({
    props: args,
    template: `<section pakiReveal [revealEffect]="revealEffect"
      [revealDuration]="revealDuration" [revealDelay]="revealDelay"
      [revealDistance]="revealDistance" [revealBlur]="revealBlur"
      [revealRepeat]="revealRepeat" [revealDisabled]="revealDisabled"
      style="padding: 24px; border: 1px solid var(--color-border, currentColor); border-radius: 12px">
      <h2>Agenda da semana</h2>
      <p>O bloco aparece quando entra na tela.</p>
    </section>`,
  }),
};
