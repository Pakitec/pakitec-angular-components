import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiBlurText } from '../public-api';

const meta: Meta<PakiBlurText> = {
  title: 'Componentes/BlurText',
  component: PakiBlurText,
  args: {
    text: 'Seu próximo horário está confirmado e o lembrete chega um dia antes',
    splitBy: 'word',
    duration: 700,
    delay: 0,
    stagger: 80,
    blur: 8,
    animationDisabled: false,
  },
  argTypes: {
    splitBy: { control: 'inline-radio', options: ['letter', 'word'] },
    duration: { control: { type: 'number', min: 0, max: 3000, step: 100 } },
    delay: { control: { type: 'number', min: 0, max: 10000, step: 100 } },
    stagger: { control: { type: 'number', min: 0, max: 500, step: 10 } },
    blur: { control: { type: 'number', min: 0, max: 20 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiBlurText> = {
  render: (args) => ({
    props: args,
    template: `<h2 style="color: var(--color-text-primary)">
      <paki-blur-text [text]="text" [splitBy]="splitBy" [duration]="duration" [delay]="delay"
        [stagger]="stagger" [blur]="blur" [animationDisabled]="animationDisabled" />
    </h2>`,
  }),
};
