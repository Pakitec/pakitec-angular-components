import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiShinyText } from '../public-api';

const meta: Meta<PakiShinyText> = {
  title: 'Componentes/ShinyText',
  component: PakiShinyText,
  args: {
    text: 'Agenda confirmada para a próxima semana',
    color: 'var(--color-text-secondary)',
    shineColor: 'var(--color-text-primary)',
    duration: 3000,
    pause: 1000,
    delay: 0,
    animationDisabled: false,
  },
  argTypes: {
    color: { control: 'text' },
    shineColor: { control: 'text' },
    duration: { control: { type: 'number', min: 1500, max: 20000, step: 100 } },
    pause: { control: { type: 'number', min: 0, max: 20000, step: 100 } },
    delay: { control: { type: 'number', min: 0, max: 10000, step: 100 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiShinyText> = {
  render: (args) => ({
    props: args,
    template: `<h1>
      <paki-shiny-text [text]="text" [color]="color" [shineColor]="shineColor"
        [duration]="duration" [pause]="pause" [delay]="delay"
        [animationDisabled]="animationDisabled" />
    </h1>`,
  }),
};
