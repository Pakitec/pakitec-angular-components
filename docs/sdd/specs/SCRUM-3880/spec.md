# Feature Specification: SCRUM-3880

<!-- sdd:section specs.spec-template:start -->
**Issue**: `SCRUM-3880`  
**Status**: Draft (tabela de comportamento aguarda aprovação do Léo antes das tarefas de animação)  
**Input**: Jira validado pelo refinement gate

## Objetivo

A biblioteca Pakitec não oferece animações reutilizáveis. Esta entrega cria 12 animações próprias para quem desenvolve aplicações com a biblioteca.

Cada item é acessível, configurável, importável pela API (interface de programação) pública e usa as cores dos temas da biblioteca. O desenvolvedor ganha movimento e destaque visual sem escrever animações e sem instalar dependências pesadas.

Dependências pesadas, nesta spec, são three, OGL, GSAP, Motion e React.

Antes das animações, a entrega corrige o CI (integração contínua) da `master`. Após o merge do PR (pull request, pedido de mesclagem) #8, 4 testes dos toasts falham no CI e o deploy do Storybook não ocorre. Os testes do diálogo substituem `showModal` e `close` do protótipo `HTMLDialogElement` e não os restauram.

Termos usados:

- **Diálogo modal**: diálogo que bloqueia o restante da página até ser fechado.
- **PR antecipado**: PR só da correção do CI, mesclado na `master` antes das animações.

- **Item**: um dos 12 componentes ou diretivas desta entrega.
- **Estado final**: conteúdo completo, nítido, na posição definitiva e sem movimento.
- **Versão estática**: decoração visível e parada.
- **Movimento reduzido**: preferência `prefers-reduced-motion: reduce` do sistema.
- **SSR** (renderização no servidor): o servidor gera o HTML (linguagem de marcação de páginas). **Hidratação**: o navegador assume esse HTML sem recriá-lo.
- **Critério visual**: critério `AC-*` marcado com `[VISUAL]`, que exige evidência oficial no QA (controle de qualidade).

## Usuarios e Cenarios

Os cenários citam os valores da seção "Comportamento por item".

### US-006 - Corrigir o CI da master (P0, fase 0)

O mantenedor volta a publicar a biblioteca e o Storybook. Esta jornada é executada antes das animações.

**Por que P0**: a `master` falha no CI e o Storybook não é publicado.  
**Teste independente**: entregar só a correção, pelo PR antecipado, sem nenhum item de animação.

**Cenarios de aceite**:

1. `AC-042` - **Dado** os testes do diálogo e dos toasts no mesmo worker (processo de teste), **quando** são executados, **entao** os 4 testes de diálogo modal dos toasts passam, sem teste pulado, desativado ou enfraquecido. Ao fim dos testes do diálogo, `showModal` e `close` do protótipo `HTMLDialogElement` voltam ao original. A propriedade que o ambiente não tinha é removida.
2. `AC-043` - **Dado** o PR antecipado mesclado na `master`, **quando** o CI executa, **entao** os testes, o build e o deploy do Storybook terminam com sucesso.
3. `AC-044` `[VISUAL]` - **Dado** um navegador real com um `paki-dialog` modal aberto, **quando** um toast é exibido, **entao** o toast aparece dentro do diálogo, visível e clicável.

**Regras da correção**:

- O componente de toast e os testes de toast não mudam.
- O PR antecipado contém só a correção e sai de uma branch nova, criada a partir da `origin/master`.
- A correção não muda a versão. A versão `0.8.0` continua reservada para as animações.
- O Léo aprova e mescla o PR antecipado.
- Se o `AC-044` falhar, o trabalho para e o Léo é consultado antes de qualquer alteração no componente.
- A aprovação da seção "Comportamento por item" não é pré-condição desta jornada.
- A correção precisa estar mesclada na `master` antes das tarefas de animação.

### US-001 - Animar textos e números (P1, fase 1)

O desenvolvedor destaca títulos e indicadores com os cinco itens de texto.

**Por que P1**: é a primeira fase e atende o uso mais frequente, como títulos e números.  
**Teste independente**: usar só os itens de texto em uma página e nas stories, sem os demais itens.

**Cenarios de aceite**:

1. `AC-001` `[VISUAL]` - **Dado** a story do PakiSplitText, **quando** o texto entra na tela, **entao** as letras aparecem em sequência, de baixo para cima, até o texto completo.
2. `AC-002` - **Dado** um texto vazio, um texto com 500 caracteres ou um texto alterado, **quando** o PakiSplitText o exibe, **entao** segue os limites do item, sem quebrar palavras no meio.
3. `AC-003` `[VISUAL]` - **Dado** a story do PakiBlurText, **quando** o texto entra na tela, **entao** as palavras passam de desfocadas para nítidas, em sequência.
4. `AC-004` - **Dado** um navegador sem suporte a desfoque, **quando** o PakiBlurText exibe o texto, **entao** o texto fica legível e sem erro.
5. `AC-005` `[VISUAL]` - **Dado** a story do PakiShinyText, **quando** o texto está visível, **entao** uma faixa de brilho atravessa o texto, que permanece legível.
6. `AC-006` - **Dado** duração abaixo do mínimo, **quando** o PakiShinyText anima, **entao** usa a duração mínima de 1500 ms.
7. `AC-007` `[VISUAL]` - **Dado** a story do PakiGradientText, **quando** o texto está visível, **entao** um gradiente com as cores do tema preenche o texto e se move.
8. `AC-008` - **Dado** menos de 2 cores válidas ou um navegador sem gradiente em texto, **quando** o PakiGradientText exibe o texto, **entao** usa o padrão do item ou cor sólida legível.
9. `AC-009` `[VISUAL]` - **Dado** a story do PakiCountUp com valor `1234.5`, 2 casas e prefixo `R$ `, **quando** a contagem termina, **entao** mostra `R$ 1.234,50`.
10. `AC-010` - **Dado** uma contagem em andamento, **quando** o valor muda, **entao** a contagem segue do número exibido até o novo valor.
11. `AC-011` - **Dado** um valor inválido, **quando** o PakiCountUp o recebe, **entao** mostra `—`, sem prefixo, sufixo ou erro.

### US-002 - Animar entradas, cards e botões (P2, fase 2)

O desenvolvedor revela conteúdo na rolagem e dá resposta visual a cards e botões.

**Por que P2**: agrega interação às telas, sem bloquear o uso dos textos da fase 1.  
**Teste independente**: usar só os cinco itens de interação em uma página e nas stories.

**Cenarios de aceite**:

1. `AC-012` `[VISUAL]` - **Dado** a story do `[pakiReveal]`, **quando** o bloco entra na tela, **entao** ele surge com o efeito escolhido e termina nítido e no lugar.
2. `AC-013` - **Dado** um bloco ainda não revelado, **quando** o foco do teclado entra nele, **entao** o bloco aparece no estado final de imediato.
3. `AC-014` `[VISUAL]` - **Dado** a story do PakiSpotlightCard com mouse, **quando** o cursor passa sobre o card, **entao** uma luz acompanha o cursor dentro do card.
4. `AC-015` - **Dado** um card com botão, **quando** o usuário usa mouse, toque ou teclado, **entao** o botão funciona como fora do card.
5. `AC-016` `[VISUAL]` - **Dado** a story do `[pakiMagnet]`, **quando** o cursor se aproxima do botão, **entao** o botão se desloca na direção do cursor, até 12 px.
6. `AC-017` - **Dado** um elemento desabilitado, **quando** o cursor se aproxima, **entao** o elemento não se move.
7. `AC-018` `[VISUAL]` - **Dado** a story do PakiTiltedCard, **quando** o cursor passa sobre o card, **entao** o card inclina em 3D e mostra o brilho.
8. `AC-019` - **Dado** um card inclinado, **quando** o cursor sai, **entao** o card volta à posição plana em até 300 ms.
9. `AC-020` `[VISUAL]` - **Dado** a story do `[pakiStarBorder]`, **quando** o elemento está visível, **entao** um ponto de luz percorre o contorno e respeita os cantos arredondados.
10. `AC-021` - **Dado** um elemento com borda animada, **quando** ele muda de tamanho, **entao** a luz segue o novo contorno.

### US-003 - Animar fundos (P3, fase 3)

O desenvolvedor aplica um fundo decorativo atrás do conteúdo de uma seção.

**Por que P3**: é decorativo e tem o maior custo de desempenho.  
**Teste independente**: usar só os dois fundos em uma seção com texto e botão.

**Cenarios de aceite**:

1. `AC-022` `[VISUAL]` - **Dado** a story do PakiAurora com conteúdo, **quando** a seção está visível, **entao** gradientes fluidos aparecem atrás do conteúdo legível.
2. `AC-023` - **Dado** um fundo ativo, **quando** o usuário clica no conteúdo, **entao** a decoração não intercepta o clique.
3. `AC-024` `[VISUAL]` - **Dado** a story do PakiParticles com conteúdo, **quando** a seção está visível, **entao** partículas flutuam atrás do conteúdo legível.
4. `AC-025` - **Dado** quantidade 1000, **quando** o PakiParticles desenha, **entao** desenha no máximo 200 partículas, ou 80 em área com largura abaixo de 600 px.
5. `AC-026` - **Dado** `interactive` ligado e um mouse, **quando** o cursor passa pela área, **entao** as partículas próximas se afastam dele.

### US-004 - Usar os itens com segurança em qualquer aplicação (P1, todas as fases)

A aplicação adota os itens sem prejudicar acessibilidade, servidor, desempenho ou tamanho do pacote.

**Por que P1**: um item que quebra a aplicação ou exclui usuários não pode ser publicado.  
**Teste independente**: aplicar os cenários a cada fase, com os itens já prontos.

**Cenarios de aceite**:

1. `AC-027` `[VISUAL]` - **Dado** movimento reduzido ativo, **quando** os 12 itens são exibidos, **entao** cada um mostra o estado final ou a versão estática, com todo o conteúdo visível.
2. `AC-028` - **Dado** itens em uso, **quando** a preferência de movimento muda, **entao** cada item muda de estado sem recarregar a página.
3. `AC-029` - **Dado** uma página com os 12 itens, **quando** o teste automatizado a renderiza no servidor e a hidrata, **entao** não há erro nem divergência e o HTML do servidor contém o conteúdo legível.
4. `AC-030` - **Dado** um leitor de tela, **quando** ele percorre os itens, **entao** lê cada texto completo uma única vez e ignora a decoração.
5. `AC-031` - **Dado** navegação por teclado, **quando** um item é aplicado, **entao** a ordem de foco e as teclas funcionam como sem o item.
6. `AC-032` - **Dado** uma tela de toque, **quando** o usuário toca um item com efeito de hover, **entao** o efeito não ocorre e o toque aciona o conteúdo normalmente.
7. `AC-033` - **Dado** uma animação contínua, **quando** o item sai da tela ou a aba fica oculta, **entao** nenhum quadro novo é processado até o item voltar.
8. `AC-034` - **Dado** um item ativo, **quando** ele é destruído, **entao** não restam listeners, observers, timers ou quadros agendados por ele.
9. `AC-035` - **Dado** uma aplicação que importa só componentes existentes, **quando** é compilada, **entao** o pacote não inclui os novos itens nem dependências pesadas, e esses componentes funcionam como antes.
10. `AC-036` `[VISUAL]` - **Dado** os temas claro e escuro, **quando** as novas stories exibem texto dos 12 itens ou conteúdo de demonstração, **entao** o contraste é de pelo menos 4,5:1, ou 3:1 em texto grande.
11. `AC-037` - **Dado** um item com a animação desativada pela entrada do item, **quando** é exibido, **entao** mostra o estado final ou a versão estática.
12. `AC-038` - **Dado** um navegador sem um recurso de animação, **quando** um item é exibido, **entao** o conteúdo fica legível e utilizável, sem erro.

### US-005 - Encontrar e publicar os itens (P1)

O desenvolvedor conhece cada item pelo Storybook e pelo README. O Léo publica a versão com a licença respeitada.

**Por que P1**: sem documentação e sem licença respeitada, a entrega não pode ser publicada.  
**Teste independente**: conferir stories, README, versão e resultado das validações.

**Cenarios de aceite**:

1. `AC-039` - **Dado** a entrega concluída, **quando** o desenvolvedor abre o Storybook e o README, **entao** encontra, para cada item, story com controles, uso, entradas e padrões.
2. `AC-040` - **Dado** o lote concluído, **quando** a validação roda, **entao** `npm run test`, `npm run build` e `npm run build-storybook` passam, na versão `0.8.0`.
3. `AC-041` - **Dado** o README e o código publicados, **quando** são revisados, **entao** o README cita React Bits, de David Haz, como referência visual, e a implementação é própria.

## Comportamento por item

**Pré-condição das animações**: o Léo aprova esta seção antes de qualquer tarefa de build de animação. A correção do CI (`US-006`) não depende dessa aprovação. Mudança posterior em gatilho, entrada, padrão ou limite exige nova aprovação.

### Tabela resumo

| # | Item | Forma de uso | Gatilho | Padrões principais | Critérios |
| --- | --- | --- | --- | --- | --- |
| 1 | PakiSplitText | `paki-split-text` | Entra na tela, uma vez | por letra; 500 ms; intervalo 40 ms; sobe 16 px | AC-001, AC-002 |
| 2 | PakiBlurText | `paki-blur-text` | Entra na tela, uma vez | por palavra; 700 ms; intervalo 80 ms; desfoque 8 px | AC-003, AC-004 |
| 3 | PakiShinyText | `paki-shiny-text` | Contínuo enquanto visível | passagem 3000 ms; pausa 1000 ms | AC-005, AC-006 |
| 4 | PakiGradientText | `paki-gradient-text` | Contínuo enquanto visível | ciclo 8000 ms; 3 cores do tema | AC-007, AC-008 |
| 5 | PakiCountUp | `paki-count-up` | Entra na tela, uma vez | de 0; 2000 ms; `pt-BR`; 0 casas | AC-009 a AC-011 |
| 6 | PakiReveal | `[pakiReveal]` | Entra na tela | subida 24 px com fade; 600 ms; sem repetir | AC-012, AC-013 |
| 7 | PakiSpotlightCard | `paki-spotlight-card` | Cursor sobre o card | luz de 300 px; transição 200 ms | AC-014, AC-015 |
| 8 | PakiMagnet | `[pakiMagnet]` | Cursor a até 80 px | força 0,3; máximo 12 px; retorno 300 ms | AC-016, AC-017 |
| 9 | PakiTiltedCard | `paki-tilted-card` | Cursor sobre o card | 10 graus; escala 1,02; brilho ligado | AC-018, AC-019 |
| 10 | PakiStarBorder | `[pakiStarBorder]` | Contínuo enquanto visível | volta de 6000 ms; espessura 2 px | AC-020, AC-021 |
| 11 | PakiAurora | `paki-aurora` | Contínuo enquanto visível | ciclo 12000 ms; intensidade 0,15 | AC-022, AC-023 |
| 12 | PakiParticles | `paki-particles` | Contínuo enquanto visível | 60 partículas; 20 px/s; sem interação | AC-024 a AC-026 |

### Regras comuns aos 12 itens

| Situação | Comportamento |
| --- | --- |
| Entra na tela | O gatilho ocorre quando 20% do item, ou 20% da altura da janela, fica visível. |
| Desativar | Componentes: `animationDisabled: boolean`. Diretivas: entrada própria (`revealDisabled`, `magnetDisabled`, `starBorderDisabled`). Padrão `false`. |
| Movimento reduzido | Estado final ou versão estática. Vale também para hover. Se a preferência não puder ser lida, vale o mesmo. |
| Preferência volta a permitir movimento | Animações contínuas e de hover retomam. Entradas já exibidas não repetem. |
| Animação desativada durante o uso | O item vai de imediato ao estado final ou à versão estática. |
| Servidor | O HTML mostra o conteúdo no estado final, legível. |
| Item já visível na hidratação | Nos itens de entrada (1, 2, 5 e 6), o conteúdo permanece no estado final. Não some para animar. |
| Item fora da tela na hidratação, ou criado só no navegador | Anima ao entrar na tela. |
| Número fora do intervalo | Usa o limite mais próximo. |
| Número não finito ou vazio | Usa o padrão. Exceção: `value` do PakiCountUp. |
| Cor inválida | Usa a cor padrão do tema. |
| Duração `0` em entrada ou contagem | Mostra o estado final de imediato. |
| Troca de tema durante o uso | Cores padrão acompanham o tema, sem recarregar. |
| Redimensionamento | O item se ajusta ao novo tamanho, sem cortar conteúdo e sem criar rolagem horizontal. |
| Toque | Efeitos de hover ficam desligados (itens 7, 8, 9 e interação do item 12). |
| Sem suporte do navegador | Conteúdo no estado final ou decoração estática, sem erro. |
| Fora da tela ou aba oculta | Animações contínuas pausam. |
| Piscar | Nenhum item alterna visível e invisível em repetição, nem passa de 3 flashes por segundo. |

Todas as durações e atrasos usam milissegundos (ms). Cores aceitam valores CSS (folhas de estilo), inclusive variáveis do tema. A "cor de destaque de texto" mistura 80% de `--color-accent` com 20% de `--color-text-primary`, para manter o contraste no tema escuro.

### 1. PakiSplitText (`paki-split-text`)

Entrada escalonada de um texto, por letra ou por palavra.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `text` | `string` (obrigatória) | - | - |
| `splitBy` | `'letter' \| 'word'` | `'letter'` | - |
| `duration` | `number` | `500` | 0 a 3000 |
| `delay` | `number` | `0` | 0 a 10000 |
| `stagger` (intervalo entre partes) | `number` | `40` | 0 a 500 |
| `offsetY` (px) | `number` | `16` | 0 a 100 |
| `animationDisabled` | `boolean` | `false` | - |

Estados e limites:

- Texto vazio: não mostra nada, sem erro.
- Texto longo: quebra linhas entre palavras. A soma dos intervalos não passa de 2000 ms.
- Texto com mais de 500 caracteres: aparece no estado final, sem animação.
- Acentos e emojis contam como um caractere e não se separam.
- Texto alterado: o novo texto aparece no estado final, sem repetir a animação.
- A cor é a do texto ao redor.

Critérios: `AC-001` `[VISUAL]`, `AC-002`.

### 2. PakiBlurText (`paki-blur-text`)

Revelação de um texto de desfocado para nítido.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `text` | `string` (obrigatória) | - | - |
| `splitBy` | `'letter' \| 'word'` | `'word'` | - |
| `duration` | `number` | `700` | 0 a 3000 |
| `delay` | `number` | `0` | 0 a 10000 |
| `stagger` | `number` | `80` | 0 a 500 |
| `blur` (px) | `number` | `8` | 0 a 20 |
| `animationDisabled` | `boolean` | `false` | - |

Estados e limites:

- Texto vazio, longo, alterado, acentos e cor: iguais aos do PakiSplitText.
- Sem suporte a desfoque: o texto aparece com fade ou no estado final.

Critérios: `AC-003` `[VISUAL]`, `AC-004`.

### 3. PakiShinyText (`paki-shiny-text`)

Brilho que atravessa o texto da esquerda para a direita.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `text` | `string` (obrigatória) | - | - |
| `color` (texto) | `string` | `--color-text-secondary` | - |
| `shineColor` | `string` | `--color-text-primary` | - |
| `duration` (uma passagem) | `number` | `3000` | 1500 a 20000 |
| `pause` (entre passagens) | `number` | `1000` | 0 a 20000 |
| `delay` (início) | `number` | `0` | 0 a 10000 |
| `animationDisabled` | `boolean` | `false` | - |

Estados e limites:

- Texto vazio: não mostra nada. Texto longo: quebra linhas e o brilho continua legível.
- Versão estática e sem suporte: texto sólido em `color`.

Critérios: `AC-005` `[VISUAL]`, `AC-006`.

### 4. PakiGradientText (`paki-gradient-text`)

Gradiente com as cores do tema que se move dentro do texto.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `text` | `string` (obrigatória) | - | - |
| `colors` | `string[]` | destaque de texto, `--color-info-text`, destaque de texto | 2 a 6 cores |
| `duration` (um ciclo) | `number` | `8000` | 3000 a 30000 |
| `delay` | `number` | `0` | 0 a 10000 |
| `animationDisabled` | `boolean` | `false` | - |

Estados e limites:

- Texto vazio: não mostra nada. Texto longo: o gradiente cobre todas as linhas.
- Menos de 2 cores válidas: usa as cores padrão. Mais de 6: usa as 6 primeiras.
- Versão estática: gradiente parado. Sem suporte a gradiente em texto: cor de destaque de texto, sólida.

Critérios: `AC-007` `[VISUAL]`, `AC-008`.

### 5. PakiCountUp (`paki-count-up`)

Contador que vai de um número inicial até o valor final.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `value` | `number \| null \| undefined` (obrigatória) | - | finito; `null` e `undefined` são o caso vazio |
| `from` | `number` | `0` | finito |
| `duration` | `number` | `2000` | 0 a 10000 |
| `delay` | `number` | `0` | 0 a 10000 |
| `decimals` | `number` | `0` | 0 a 6 |
| `prefix` | `string` | `''` | - |
| `suffix` | `string` | `''` | - |
| `locale` | `string` | `'pt-BR'` | inválido vira `'pt-BR'` |
| `useGrouping` (separador de milhar) | `boolean` | `true` | - |
| `animationDisabled` | `boolean` | `false` | - |

Estados e limites:

- `value` inválido (vazio, não numérico ou infinito): mostra `—`, sem prefixo ou sufixo.
- Valor alterado durante a contagem: segue do número exibido até o novo valor, com nova duração completa.
- Valor alterado após a contagem: conta do valor exibido até o novo. Fora da tela, mostra o novo valor de imediato.
- Valor válido após um inválido: conta a partir de `from`.
- `value` menor que `from`: conta em ordem decrescente. Negativos são aceitos.
- A contagem não ultrapassa o valor final e termina exatamente nele.
- Número longo: não corta dígitos.
- Servidor e leitor de tela: valor final formatado. O leitor não anuncia os números intermediários.

Critérios: `AC-009` `[VISUAL]`, `AC-010`, `AC-011`.

### 6. PakiReveal (`[pakiReveal]`)

Revela um bloco quando ele entra na tela.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `revealEffect` | `'fade' \| 'blur' \| 'up' \| 'down' \| 'left' \| 'right'` | `'up'` | - |
| `revealDuration` | `number` | `600` | 0 a 3000 |
| `revealDelay` | `number` | `0` | 0 a 10000 |
| `revealDistance` (px) | `number` | `24` | 0 a 100 |
| `revealBlur` (px, efeito `blur`) | `number` | `8` | 0 a 20 |
| `revealRepeat` | `boolean` | `false` | - |
| `revealDisabled` | `boolean` | `false` | - |

Estados e limites:

- Todos os efeitos incluem fade. `up` significa que o bloco sobe até o lugar.
- Com `revealRepeat`, o bloco repete o efeito após sair totalmente da tela.
- Foco do teclado dentro do bloco: mostra o estado final de imediato.
- Bloco vazio: sem erro. Bloco mais alto que a janela: o gatilho comum garante a revelação.
- O deslocamento lateral não cria rolagem horizontal.

Critérios: `AC-012` `[VISUAL]`, `AC-013`.

### 7. PakiSpotlightCard (`paki-spotlight-card`)

Card que recebe qualquer conteúdo e mostra uma luz sob o cursor.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `spotlightColor` | `string` | `--color-accent` com 15% de opacidade | - |
| `spotlightSize` (diâmetro em px) | `number` | `300` | 50 a 800 |
| `duration` (aparecer e sumir) | `number` | `200` | 0 a 1000 |
| `animationDisabled` | `boolean` | `false` | - |

Estados e limites:

- O fundo do card é `--color-bg-surface`. Borda, raio e sombra seguem os tokens do tema.
- Sem cursor, com toque, movimento reduzido ou desativado: card comum, sem luz.
- Card vazio ou com conteúdo longo: o tamanho segue o conteúdo.

Critérios: `AC-014` `[VISUAL]`, `AC-015`.

### 8. PakiMagnet (`[pakiMagnet]`)

Atrai o elemento na direção do cursor próximo.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `magnetStrength` (fração da distância ao centro) | `number` | `0.3` | 0 a 1 |
| `magnetRadius` (px além das bordas) | `number` | `80` | 0 a 200 |
| `magnetMaxOffset` (px) | `number` | `12` | 0 a 24 |
| `magnetDuration` (retorno) | `number` | `300` | 0 a 1000 |
| `magnetDisabled` | `boolean` | `false` | - |

Estados e limites:

- O elemento não muda o espaço que ocupa nem empurra os vizinhos.
- Elemento desabilitado, toque, movimento reduzido ou desativado: fica parado na posição original.
- O clique continua funcionando durante o deslocamento.
- Estilos de posição já aplicados pela aplicação continuam válidos.

Critérios: `AC-016` `[VISUAL]`, `AC-017`.

### 9. PakiTiltedCard (`paki-tilted-card`)

Card que inclina em 3D conforme a posição do cursor.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `maxTilt` (graus) | `number` | `10` | 0 a 20 |
| `scale` (no hover) | `number` | `1.02` | 1 a 1.1 |
| `glare` (brilho) | `boolean` | `true` | - |
| `glareOpacity` | `number` | `0.1` | 0 a 0.5 |
| `duration` (retorno) | `number` | `300` | 0 a 1000 |
| `animationDisabled` | `boolean` | `false` | - |

Estados e limites:

- Fundo, borda, raio e sombra seguem os tokens do tema.
- O brilho não reduz o contraste abaixo do mínimo e não intercepta cliques.
- Sem cursor, com toque, movimento reduzido ou desativado: card plano, sem brilho.
- Card vazio ou com conteúdo longo: o tamanho segue o conteúdo.

Critérios: `AC-018` `[VISUAL]`, `AC-019`.

### 10. PakiStarBorder (`[pakiStarBorder]`)

Ponto de luz que percorre o contorno de um elemento, como botão ou card.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `starBorderColor` | `string` | `--color-accent` | - |
| `starBorderDuration` (uma volta) | `number` | `6000` | 2000 a 30000 |
| `starBorderDelay` | `number` | `0` | 0 a 10000 |
| `starBorderThickness` (px) | `number` | `2` | 1 a 6 |
| `starBorderDisabled` | `boolean` | `false` | - |

Estados e limites:

- A borda respeita o raio do elemento e não muda o tamanho nem o conteúdo.
- O indicador de foco continua visível.
- Elemento desabilitado: borda parada.
- Versão estática e sem suporte: borda parada e discreta na cor escolhida, ou o elemento original.

Critérios: `AC-020` `[VISUAL]`, `AC-021`.

### 11. PakiAurora (`paki-aurora`)

Fundo decorativo em gradientes fluidos, atrás do conteúdo projetado.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `colors` | `string[]` | `--color-accent`, `--info-500`, `--color-accent-tint` | 2 a 5 cores |
| `duration` (um ciclo) | `number` | `12000` | 6000 a 60000 |
| `intensity` (opacidade máxima da decoração) | `number` | `0.15` | 0 a 0.6 |
| `animationDisabled` | `boolean` | `false` | - |

Estados e limites:

- O tamanho segue o conteúdo ou o tamanho definido pela aplicação. Área sem altura não mostra decoração.
- Menos de 2 cores válidas: usa o padrão. Mais de 5: usa as 5 primeiras.
- Versão estática: gradiente parado. Sem suporte: fundo do tema, com o conteúdo visível.
- O contraste mínimo vale para os textos `--color-text-primary` e `--color-text-secondary` com os padrões.

Critérios: `AC-022` `[VISUAL]`, `AC-023`.

### 12. PakiParticles (`paki-particles`)

Partículas flutuantes atrás do conteúdo projetado, com interação opcional.

| Entrada | Tipo | Padrão | Limites |
| --- | --- | --- | --- |
| `count` | `number` | `60` | 0 a 200; até 80 se a largura for menor que 600 px |
| `color` | `string` | `--color-accent` | - |
| `size` (diâmetro máximo em px) | `number` | `3` | 1 a 6 |
| `speed` (px por segundo) | `number` | `20` | 0 a 60 |
| `opacity` | `number` | `0.5` | 0 a 1 |
| `interactive` (partículas fogem do cursor) | `boolean` | `false` | raio fixo de 100 px |
| `animationDisabled` | `boolean` | `false` | - |

Estados e limites:

- Área de desenho e quantidade se ajustam ao redimensionamento, sem distorcer as partículas.
- Onde partículas se sobrepõem, a opacidade da decoração não passa do valor de `opacity`.
- `count` igual a `0` ou área sem tamanho: não desenha e não processa quadros.
- `speed` igual a `0`, movimento reduzido ou desativado: partículas paradas.
- Valor alterado durante o uso: a nova configuração vale sem recarregar.
- Sem suporte a desenho no navegador: sem partículas, com o conteúdo visível.

Critérios: `AC-024` `[VISUAL]`, `AC-025`, `AC-026`.

## Requisitos funcionais

- `FR-001`: a API pública exporta os 12 itens como componentes ou diretivas standalone (importáveis sem módulo), com os nomes desta spec.
- `FR-002`: cada item segue o gatilho, as entradas, os padrões, os estados e os limites da seção "Comportamento por item".
- `FR-003`: cada item permite desativar a animação. Isso inclui todas as animações contínuas.
- `FR-004`: cada item respeita o movimento reduzido, inclusive quando a preferência muda durante o uso.
- `FR-005`: os itens funcionam com SSR e hidratação e entregam conteúdo legível no HTML do servidor.
- `FR-006`: o projeto ganha um teste automatizado de renderização no servidor e hidratação com os 12 itens. `@angular/ssr` e `@angular/platform-server` entram só como `devDependencies`.
- `FR-007`: leitores de tela leem o texto completo uma única vez. Elementos decorativos usam `aria-hidden`.
- `FR-008`: os itens não mudam foco, ordem de tabulação nem comportamento do teclado.
- `FR-009`: em telas de toque, os efeitos que dependem de hover ficam desligados.
- `FR-010`: cada item libera todos os recursos que criou quando é destruído.
- `FR-011`: cada item tem story com controles no Storybook e documentação de uso no README.
- `FR-012`: cada item tem testes unitários, incluindo movimento reduzido, acessibilidade e limpeza de recursos.
- `FR-013`: os componentes existentes mantêm API, aparência e comportamento.
- `FR-014`: o README cita React Bits, de David Haz, como referência visual.
- `FR-015`: os testes do diálogo restauram `showModal` e `close` do protótipo `HTMLDialogElement` ao terminar. A propriedade que o ambiente não tinha é removida.
- `FR-016`: a correção do CI é entregue no PR antecipado, conforme as regras da `US-006`, sem mudar a versão.
- `FR-017`: um toast exibido com um `paki-dialog` modal aberto aparece dentro do diálogo, visível e clicável.

## Requisitos nao funcionais

- `NFR-001` (partículas): no máximo 200 por instância, ou 80 em largura abaixo de 600 px.
- `NFR-002` (pausa): fora da tela ou com a aba oculta, cada animação contínua processa zero quadros. Ao voltar, retoma sem salto.
- `NFR-003` (contraste): 4,5:1 para texto e 3:1 para texto grande (a partir de 24 px, ou 18,66 px em negrito). A garantia vale para o texto dos 12 itens e para o conteúdo de demonstração das novas stories. Botões de componentes existentes ficam fora. Vale em todos os quadros, nos temas claro e escuro, com os padrões. Sobre o PakiParticles, a garantia cobre `--color-text-primary`; o README informa o limite. No PakiParticles, a sobreposição de partículas não acumula opacidade. Cores e opacidades escolhidas pela aplicação são responsabilidade dela, e o README informa isso.
- `NFR-004` (piscar): nenhum item passa de 3 flashes por segundo.
- `NFR-005` (dependências): nenhuma dependência pesada (three, OGL, GSAP, Motion ou React) entra no projeto como dependência de execução ou `peerDependencies`.
- `NFR-006` (pacote): a aplicação recebe só o que importa (tree-shaking). Quem não importa um item novo não recebe o código dele.
- `NFR-007` (tecnologia preferida): CSS, Web Animations API e Canvas 2D. WebGL, three ou OGL exigem justificativa e consulta ao Léo antes do uso.
- `NFR-008` (licença): implementação própria. React Bits serve só como referência visual. Ninguém lê, copia ou traduz código ou shaders dele, nem acessa o repositório ou o site. Não há uso de React Bits Pro. Se algo derivado for necessário, o trabalho para e o Léo é consultado.
- `NFR-009` (compatibilidade): os itens seguem as convenções da biblioteca para Angular 22.
- `NFR-010` (isolamento dos testes): o resultado dos testes dos toasts não depende de os testes do diálogo rodarem antes no mesmo worker. A correção não pula, desativa nem enfraquece testes.

## Entidades e Dados

- Não há entidades persistidas, requisições ou dados pessoais.
- Os dados são as entradas de cada item e o conteúdo fornecido pela aplicação. Eles existem só enquanto o item está na tela.
- O texto recebido é exibido como texto, nunca como marcação HTML.
- A preferência de movimento e o tipo de ponteiro são lidos no navegador e não são guardados nem enviados.

## Edge Cases

Os casos por item estão em "Comportamento por item". Casos transversais:

- Vários itens na mesma página ou no mesmo elemento funcionam sem interferir uns nos outros.
- `[pakiReveal]` e `[pakiMagnet]` no mesmo elemento funcionam juntos. O `transform` definido pela aplicação é preservado.
- Item destruído no meio de uma animação não gera erro.
- Item oculto na criação (aba interna ou seção fechada) anima quando ficar visível.
- Aba aberta em segundo plano: entradas e contagens não deixam conteúdo invisível ou incorreto.
- JavaScript indisponível após o SSR: o conteúdo permanece legível.

## Criterios de sucesso

- `SC-001`: os 12 itens são importados pela API pública e têm story e seção no README.
- `SC-002`: com movimento reduzido, 0 de 12 itens executam movimento e 100% do conteúdo fica visível.
- `SC-003`: o teste de servidor e hidratação termina com 0 erros e 0 divergências.
- `SC-004`: o pacote de uma aplicação que usa só componentes existentes contém 0 itens novos e 0 dependências pesadas.
- `SC-005`: testes e builds terminam sem falhas.
- `SC-006`: 100% dos textos dos 12 itens e do conteúdo de demonstração das novas stories atingem o contraste mínimo nos dois temas.
- `SC-007`: todos os critérios `[VISUAL]` têm evidência oficial no QA.
- `SC-008`: com os testes do diálogo e dos toasts no mesmo worker, há 0 falhas e 4 de 4 testes de diálogo modal dos toasts passam.
- `SC-009`: após o merge do PR antecipado, o CI termina com 0 falhas nos testes, no build e no deploy do Storybook.

### Critérios visuais (evidência oficial no QA)

`AC-001`, `AC-003`, `AC-005`, `AC-007`, `AC-009`, `AC-012`, `AC-014`, `AC-016`, `AC-018`, `AC-020`, `AC-022`, `AC-024`, `AC-027`, `AC-036` e `AC-044`. São 15 critérios.

## Escopo

- Fase 0: correção do CI da `master`, no PR antecipado, sem nova versão.
- Os 12 itens, em uma única entrega com três fases: texto (1 a 5), interações (6 a 10) e fundos (11 e 12).
- Stories, README, testes e teste de SSR e hidratação.
- Versão `0.8.0`. A tag `v0.8.0` é criada após o merge.

## Fora de escopo

- Demais efeitos, como Silk e Ripple Grid.
- WebGL e shaders, salvo nova decisão do Léo.
- Configuração global para desativar animações na aplicação inteira.
- Mudanças em componentes existentes, inclusive no componente de toast. A correção do CI muda só o isolamento dos testes do diálogo.
- Mudanças nos testes de toast.
- Modificações não commitadas de instrumentação SDD (Spec-Driven Development, desenvolvimento guiado por spec) presentes na árvore de trabalho.

## Dependencias

- Aprovação da seção "Comportamento por item" pelo Léo, antes das tarefas de animação. Não vale para a correção do CI.
- Aprovação e merge do PR antecipado pelo Léo.
- A correção do CI mesclada na `master`, antes das tarefas de animação.
- A branch do PR antecipado sai da `origin/master`. A base de referência é `b23b493`, versão 0.7.0.
- As animações partem da `origin/master` atualizada, já com a correção.
- `@angular/ssr` e `@angular/platform-server`, como `devDependencies`.

## Premissas

Os fatos são as decisões registradas no Jira. As premissas abaixo foram propostas por esta spec e valem com a aprovação do Léo:

- Os valores, os nomes de entradas e os limites de "Comportamento por item" são propostas.
- Nos itens de entrada, o conteúdo já visível na hidratação não anima, para evitar que ele suma e reapareça.
- Os itens de texto recebem o texto por entrada. A aplicação define a semântica, como título ou parágrafo.
- Os temas da biblioteca são o claro e o escuro.
- Limite conhecido: no tema escuro, o `paki-button` dá contraste de 4,47:1 na variação `primary` e cerca de 3,6:1 na `secondary`. Esta spec não altera componentes existentes. As novas stories não usam esses botões como prova de contraste.
- O componente de toast não é a causa da falha do CI. Fato verificado: os testes dos toasts passam quando rodam sozinhos.
- A suíte completa local pode passar mesmo sem a correção. A prova do `AC-042` exige os dois arquivos de teste no mesmo worker.
- A story `Componentes/Toast` > `OverModalDialog` usa um `<dialog>` nativo. Sozinha, ela não prova o `AC-044`, que exige um `paki-dialog`.

## Rastreabilidade

| Requisitos | Jornadas | Cenários | Sucesso |
| --- | --- | --- | --- |
| `FR-001`, `FR-002` | `US-001`, `US-002`, `US-003` | `AC-001` a `AC-026` | `SC-001`, `SC-007` |
| `FR-003`, `FR-004` | `US-004` | `AC-027`, `AC-028`, `AC-037` | `SC-002` |
| `FR-005`, `FR-006` | `US-004` | `AC-029` | `SC-003` |
| `FR-007` a `FR-009`, `NFR-003`, `NFR-004` | `US-004` | `AC-030` a `AC-032`, `AC-036`, `AC-038` | `SC-002`, `SC-006` |
| `FR-010`, `NFR-001`, `NFR-002` | `US-003`, `US-004` | `AC-025`, `AC-033`, `AC-034` | `SC-005` |
| `FR-013`, `NFR-005` a `NFR-007` | `US-004` | `AC-035` | `SC-004` |
| `FR-011`, `FR-012`, `FR-014`, `NFR-008`, `NFR-009` | `US-005` | `AC-039` a `AC-041` | `SC-001`, `SC-005` |
| `FR-015`, `NFR-010` | `US-006` | `AC-042` (critério 7 do Jira) | `SC-008` |
| `FR-016` | `US-006` | `AC-043` (critério 8 do Jira) | `SC-009` |
| `FR-017` | `US-006` | `AC-044` (critério 9 do Jira) | `SC-007` |

Jira: `SCRUM-3880`. `REFINEMENT_GATE: PASS`, hash `fae5b5af8766163cf9b49f5eadcbe80f568c1961022e48c81f408223b2076566`.

## Clarificacoes

Nenhuma marcacao `[NEEDS CLARIFICATION]` pode permanecer numa spec aprovada. Se surgir uma lacuna, volte ao Jira e execute novamente o refinement gate.

## Gate da Spec

`READY` somente com `checklist.md` aprovado.
<!-- sdd:section specs.spec-template:end -->
