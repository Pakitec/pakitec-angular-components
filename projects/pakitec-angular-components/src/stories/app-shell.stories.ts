import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig, moduleMetadata } from '@storybook/angular-vite';
import { Component } from '@angular/core';
import { provideRouter } from '@angular/router';

import { PakiAppShell } from '../lib/components/app-shell/paki-app-shell';
import { PakiIconButton } from '../lib/components/icon-button/paki-icon-button';

@Component({ template: '' })
class StoryRoute {}

const meta: Meta<PakiAppShell> = {
  title: 'Componentes/App shell',
  component: PakiAppShell,
  decorators: [
    applicationConfig({ providers: [provideRouter([{ path: '**', component: StoryRoute }])] }),
    moduleMetadata({ imports: [PakiIconButton] }),
  ],
  parameters: { layout: 'fullscreen' },
  args: {
    brand: 'Acme',
    brandRoute: '/inicio',
    heading: 'Clientes',
    subheading: 'Cadastro e consulta de clientes',
    accountName: 'Loja Centro',
    accountDetail: 'ana.souza.com.endereco.longo@acme.test',
    footnote: 'Acme - versão 1.0',
    items: [
      { label: 'Clientes', route: '/clientes', icon: 'alunos' },
      { label: 'Agenda', route: '/agenda', icon: 'calendario' },
      { group: 'Configurações' },
      { label: 'Usuários', route: '/usuarios', icon: 'usuario' },
      { divider: true },
      { label: 'Sobre', route: '/sobre', icon: 'sobre' },
    ],
  },
  render: (args) => ({
    props: args,
    template: `<paki-app-shell [brand]="brand" [brandRoute]="brandRoute" [items]="items"
      [heading]="heading" [subheading]="subheading" [accountName]="accountName"
      [accountDetail]="accountDetail" [footnote]="footnote">
      <button pakiShellActions pakiIconButton icon="lua" label="Ativar tema escuro" bordered></button>
      <p>Conteúdo da página.</p>
    </paki-app-shell>`,
  }),
};

export default meta;
type Story = StoryObj<PakiAppShell>;

/** Reduza a janela abaixo de 1024 px para ver a gaveta. */
export const Playground: Story = {};
