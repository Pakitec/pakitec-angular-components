import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiSplitText } from '../public-api';

const meta: Meta<PakiSplitText> = {
  title: 'Componentes/SplitText',
  component: PakiSplitText,
  args: {
    text: 'Agenda confirmada para a próxima semana',
    splitBy: 'letter',
    duration: 500,
    delay: 0,
    stagger: 40,
    offsetY: 16,
    animationDisabled: false,
  },
  argTypes: {
    splitBy: { control: 'inline-radio', options: ['letter', 'word'] },
    duration: { control: { type: 'number', min: 0, max: 3000, step: 100 } },
    delay: { control: { type: 'number', min: 0, max: 10000, step: 100 } },
    stagger: { control: { type: 'number', min: 0, max: 500, step: 10 } },
    offsetY: { control: { type: 'number', min: 0, max: 100 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiSplitText> = {
  render: (args) => ({
    props: args,
    template: `<h1 style="color: var(--color-text-primary)">
      <paki-split-text [text]="text" [splitBy]="splitBy" [duration]="duration" [delay]="delay"
        [stagger]="stagger" [offsetY]="offsetY" [animationDisabled]="animationDisabled" />
    </h1>`,
  }),
};
