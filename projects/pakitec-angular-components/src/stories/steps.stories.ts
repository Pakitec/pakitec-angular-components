import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiSteps } from '../public-api';
const meta: Meta<PakiSteps> = { title: 'Componentes/Steps', component: PakiSteps, args: { steps: ['Apresentação', 'Empresa', 'Usuário', 'Criando'], current: 2 } };
export default meta;
type Story = StoryObj<PakiSteps>;
export const Playground: Story = {};
