import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiSpinner } from '../public-api';
const meta: Meta<PakiSpinner> = { title: 'Componentes/Spinner', component: PakiSpinner, args: { label: 'Aguarde, criando assinatura' } };
export default meta;
type Story = StoryObj<PakiSpinner>;
export const Playground: Story = {};
