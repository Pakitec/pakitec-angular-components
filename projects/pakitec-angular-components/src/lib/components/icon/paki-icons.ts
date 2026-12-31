/** Desenhos dos ícones: conteúdo interno de um SVG (Scalable Vector Graphics) com viewBox 0 0 24 24. */
export const PAKI_ICONS = {
  alunos:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.500-6s6.500 2.400 6.500 6M16 4.800a3.500 3.500 0 010 6.400M18 14.500c2.200.8 3.500 2.800 3.500 5.500"/>',
  auxiliares:
    '<circle cx="12" cy="7" r="3"/><circle cx="4.500" cy="10" r="2"/><circle cx="19.500" cy="10" r="2"/><path d="M7 20c0-3.500 2-6 5-6s5 2.500 5 6M2 18c0-2 1-3.500 3-3.500M22 18c0-2-1-3.500-3-3.500"/>',
  calendario:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  presenca:
    '<path d="M12 21s-7-6-7-11.500a7 7 0 0114 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  materias:
    '<path d="M5 4h12a2 2 0 012 2v15H7a2 2 0 01-2-2zM5 19a2 2 0 012-2h12"/>',
  tags:
    '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.500" cy="8.500" r="1.200"/>',
  mapas:
    '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  unidade:
    '<path d="M3 21h18M5 21V8l7-5 7 5v13M10 21v-6h4v6"/>',
  usuario:
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.500-7 8-7s8 3 8 7"/>',
  assinatura:
    '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
  sobre:
    '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.500"/>',
  sair:
    '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
  menu:
    '<path d="M4 6h16M4 12h16M4 18h16"/>',
  fechar:
    '<path d="M6 6l12 12M18 6L6 18"/>',
  lua:
    '<path d="M20 14.500A8.500 8.500 0 019.500 4a8.500 8.500 0 1010.500 10.500z"/>',
  sol:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  whatsapp:
    '<path d="M4 20l1.500-4.500A8 8 0 1112 20a8 8 0 01-3.500-.800z"/>',
  imprimir:
    '<path d="M7 8V3h10v5M7 17H4v-7a2 2 0 012-2h12a2 2 0 012 2v7h-3M7 14h10v7H7z"/>',
  exportar:
    '<path d="M12 15V3M8 7l4-4 4 4M5 13v8h14v-8"/>',
  importar:
    '<path d="M12 3v12M8 11l4 4 4-4M5 13v8h14v-8"/>',
  mais:
    '<path d="M6 12h12M12 6v12"/>',
  menos:
    '<path d="M6 12h12"/>',
  editar:
    '<path d="M4 20l4-1 11-11-3-3L5 16zM14 7l3 3"/>',
  remover:
    '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  busca:
    '<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L21 21"/>',
  filtro:
    '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  estrela:
    '<path d="M12 3l2.700 5.700 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.800z"/>',
  remoto:
    '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  substituto:
    '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3.500 3 8.500 3 12 0v-5"/>',
  alerta:
    '<path d="M12 3L2 21h20zM12 10v5M12 18v.500"/>',
  ok:
    '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
  vazio:
    '<path d="M4 13l3-9h10l3 9v7H4zM4 13h5l1 3h4l1-3h5"/>',
  seta:
    '<path d="M9 5l7 7-7 7"/>',
  voltar:
    '<path d="M15 5l-7 7 7 7"/>',
  copiar:
    '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 4H6a2 2 0 00-2 2v10"/>',
  atualizar:
    '<path d="M20 11a8 8 0 10-2 6M20 4v7h-7"/>',
  microsoft:
    '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
} as const;

export type PakiIconName = keyof typeof PAKI_ICONS;
