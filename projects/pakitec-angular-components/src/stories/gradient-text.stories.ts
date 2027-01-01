import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiGradientText } from '../public-api';

const meta: Meta<PakiGradientText> = {
  title: 'Componentes/GradientText',
  component: PakiGradientText,
  args: {
    text: 'Agenda confirmada para a próxima semana',
    duration: 8000,
    delay: 0,
    animationDisabled: false,
  },
  argTypes: {
    // Sem valor inicial, a story usa as cores padrão do item.
    colors: { control: 'object' },
    duration: { control: { type: 'number', min: 3000, max: 30000, step: 500 } },
    delay: { control: { type: 'number', min: 0, max: 10000, step: 100 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiGradientText> = {
  render: (args) => ({
    props: args,
    template: `<h1>
      <paki-gradient-text [text]="text" ${args.colors ? '[colors]="colors"' : ''}
        [duration]="duration" [delay]="delay" [animationDisabled]="animationDisabled" />
    </h1>`,
  }),
};
