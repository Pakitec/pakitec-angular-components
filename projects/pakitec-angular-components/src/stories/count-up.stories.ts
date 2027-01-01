import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiCountUp } from '../public-api';

const meta: Meta<PakiCountUp> = {
  title: 'Componentes/CountUp',
  component: PakiCountUp,
  args: {
    value: 1234.5,
    from: 0,
    duration: 2000,
    delay: 0,
    decimals: 2,
    prefix: 'R$ ',
    suffix: '',
    locale: 'pt-BR',
    useGrouping: true,
    animationDisabled: false,
  },
  argTypes: {
    value: { control: 'number' },
    from: { control: 'number' },
    duration: { control: { type: 'number', min: 0, max: 10000, step: 100 } },
    delay: { control: { type: 'number', min: 0, max: 10000, step: 100 } },
    decimals: { control: { type: 'number', min: 0, max: 6, step: 1 } },
  },
};
export default meta;

export const Playground: StoryObj<PakiCountUp> = {
  render: (args) => ({
    props: args,
    template: `<h1>
      <paki-count-up [value]="value" [from]="from" [duration]="duration" [delay]="delay"
        [decimals]="decimals" [prefix]="prefix" [suffix]="suffix" [locale]="locale"
        [useGrouping]="useGrouping" [animationDisabled]="animationDisabled" />
    </h1>`,
  }),
};
