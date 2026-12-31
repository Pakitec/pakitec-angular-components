import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiAlert } from '../public-api';
const meta: Meta<PakiAlert> = {
  title: 'Componentes/Alert',
  component: PakiAlert,
  args: { variant: 'info', silent: false },
  argTypes: { variant: { control: 'select', options: ['info', 'success', 'warning', 'error'] } },
  render: (args) => ({ props: args, template: `<paki-alert [variant]="variant" [silent]="silent">O período de testes termina em 2 dias.</paki-alert>` }),
};
export default meta;
type Story = StoryObj<PakiAlert>;
export const Playground: Story = {};
export const Sucesso: Story = { args: { variant: 'success' } };
export const Aviso: Story = { args: { variant: 'warning' } };
export const Erro: Story = { args: { variant: 'error' } };
