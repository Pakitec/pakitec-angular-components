import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiCheckbox } from '../public-api';
const meta: Meta<PakiCheckbox> = { title: 'Componentes/Checkbox', component: PakiCheckbox, args: { label: 'Salvar e-mail?', checked: false, disabled: false } };
export default meta;
type Story = StoryObj<PakiCheckbox>;
export const Playground: Story = {};
export const Desabilitado: Story = { args: { checked: true, disabled: true } };
