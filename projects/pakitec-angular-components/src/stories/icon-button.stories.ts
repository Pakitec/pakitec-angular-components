import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiIconButton } from '../public-api';
const meta: Meta<PakiIconButton> = {
  title: 'Componentes/IconButton',
  component: PakiIconButton,
  args: { icon: 'editar', label: 'Editar', bordered: false },
  render: (args) => ({
    props: args,
    template: `<button pakiIconButton [icon]="icon" [label]="label" [bordered]="bordered"></button>`,
  }),
};
export default meta;
type Story = StoryObj<PakiIconButton>;
export const Playground: Story = {};
export const ComBorda: Story = { args: { bordered: true, icon: 'remover', label: 'Remover' } };
