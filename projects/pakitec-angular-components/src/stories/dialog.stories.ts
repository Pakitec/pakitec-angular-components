import type { Meta, StoryObj } from '@storybook/angular-vite';
import { PakiButton, PakiDialog } from '../public-api';
import { moduleMetadata } from '@storybook/angular-vite';
const meta: Meta<PakiDialog> = { title: 'Componentes/Dialog', component: PakiDialog, decorators: [moduleMetadata({ imports: [PakiButton] })], args: { heading: 'Resolver alerta' }, argTypes: { size: { control: 'select', options: ['sm', 'md', 'lg'] } } };
export default meta;
type Story = StoryObj<PakiDialog>;
export const Playground: Story = {
  render: (args) => ({
    props: { ...args, open: false },
    template: `<button pakiButton (click)="open = true">Abrir diálogo</button>
      <paki-dialog [heading]="heading" [(open)]="open">
        Registre o motivo para manter o histórico de auditoria.
        <ng-container pakiDialogActions><button pakiButton variant="ghost" (click)="open = false">Cancelar</button><button pakiButton (click)="open = false">Resolver</button></ng-container>
      </paki-dialog>`,
  }),
};
export const Confirmacao: Story = {
  render: () => ({
    props: { open: false },
    template: `<button pakiButton variant="danger" (click)="open = true">Excluir registro</button>
      <paki-dialog heading="Excluir registro" size="sm" confirmLabel="Excluir" confirmVariant="danger" [(open)]="open">
        A exclusão não pode ser desfeita.
      </paki-dialog>`,
  }),
};
export const Bloqueante: Story = {
  render: () => ({
    props: { open: false },
    template: `<button pakiButton (click)="open = true">Abrir aviso</button>
      <paki-dialog heading="Período de testes encerrado" size="sm" [blocking]="true" confirmLabel="Ir para a assinatura" [(open)]="open">
        Para usar o sistema, contrate um plano.
      </paki-dialog>`,
  }),
};
