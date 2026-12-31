import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiSwatchPicker } from '../public-api';
const meta: Meta<PakiSwatchPicker> = {
  title: 'Componentes/SwatchPicker',
  component: PakiSwatchPicker,
  args: {
    legend: 'Cor',
    value: 'primary',
    disabled: false,
    options: [
      { value: 'primary', label: 'Índigo', tone: 'primary' },
      { value: 'success', label: 'Verde', tone: 'success' },
      { value: 'warning', label: 'Laranja', tone: 'warning' },
      { value: 'danger', label: 'Vermelho', tone: 'danger' },
      { value: 'info', label: 'Ciano', tone: 'info' },
      { value: 'neutral', label: 'Cinza', tone: 'neutral' },
      { value: '#8e24aa', label: 'Cor atual', color: '#8e24aa' },
    ],
  },
};
export default meta;
type Story = StoryObj<PakiSwatchPicker>;
export const Playground: Story = {};
