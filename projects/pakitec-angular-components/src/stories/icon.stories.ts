import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PAKI_ICONS, PakiIcon } from '../public-api';
const names = Object.keys(PAKI_ICONS);
const meta: Meta<PakiIcon> = { title: 'Componentes/Icon', component: PakiIcon, args: { name: 'alunos', label: '' }, argTypes: { name: { control: 'select', options: names } } };
export default meta;
type Story = StoryObj<PakiIcon>;
export const Playground: Story = {};
export const Catalogo: Story = {
  render: () => ({
    props: { names },
    template: `<div style="display: flex; flex-wrap: wrap; gap: 16px">
      @for (name of names; track name) {
        <span style="display: grid; justify-items: center; gap: 4px; width: 96px"><paki-icon [name]="name" />{{ name }}</span>
      }
    </div>`,
  }),
};
