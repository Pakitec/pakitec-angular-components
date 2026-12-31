import type { Meta, StoryObj } from '@storybook/angular-vite';

import { PakiRadioGroup } from '../public-api';
const meta: Meta<PakiRadioGroup> = {
  title: 'Componentes/RadioGroup',
  component: PakiRadioGroup,
  args: { legend: 'Forma de pagamento', value: 'CARD', disabled: false, options: [{ value: 'CARD', label: 'Cartão de crédito' }, { value: 'BOLETO', label: 'Boleto' }, { value: 'PIX', label: 'Pix' }] },
};
export default meta;
type Story = StoryObj<PakiRadioGroup>;
export const Playground: Story = {};
