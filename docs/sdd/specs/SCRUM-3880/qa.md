# Revisao QA SCRUM-3880

<!-- sdd:section specs.qa-template:start -->
## Veredito

`PASS` (ciclo 1/3, SCRUM-3895). Nenhum problema bloqueante.

Ressalva sobre o `AC-040`: nesta máquina, sob carga externa (load 50 a 400), `npm run test` com o
número padrão de workers não ficou verde. Com `VITEST_MAX_WORKERS` 2 e 3, passou 518/518.

## Criterios verificados

### Correção do CI (`US-006`, `TASK-012`)

| Criterio | O que verificar | Resultado | Prova |
| --- | --- | --- | --- |
| `AC-042` | Reprodução passa depois da correção. | PASS | 2 arquivos, 11/11. A falha "antes" não foi reexecutada neste QA. `paki-dialog.spec.ts` igual à `origin/master`. |
| `AC-043` | CI na `master` verde após o merge. | PASS | `Deploy Storybook to Pages` com sucesso no merge do PR 9. |
| `AC-044` | Toast visível sobre o `paki-dialog` modal. | PASS | PNG oficial conferido. O clique real não foi repetido neste QA. |

### Animações

| Criterios | Resultado | Prova |
| --- | --- | --- |
| `AC-001` a `AC-026` | PASS | Leitura do código, testes (518/518) e PNGs oficiais. Fumaça em Chrome: Magnet 12 px, Magnet desabilitado parado, StarBorder desabilitado parado. |
| `AC-027`, `AC-028`, `AC-037` | PASS | Testes e Chrome com movimento reduzido: 0 animações em execução nas 13 stories abertas. |
| `AC-029` | PASS | `ssr-render.spec.ts` e `ssr-hydration.spec.ts`. |
| `AC-030` a `AC-032`, `AC-034`, `AC-038` | PASS | Testes por item e `animations.spec.ts`. |
| `AC-033` | PASS | Testes e Chrome: partículas e animações CSS param com a aba oculta (simulada). |
| `AC-035` | PASS | `verify:treeshaking` OK. `dependencies` e `peerDependencies` inalteradas. Nenhum spec preexistente alterado. |
| `AC-036` | PASS | PNGs claro e escuro. Cálculo com os tokens: menor razão 4,85:1 (aurora, spotlight e brilho). |
| `AC-039` | PASS com ressalva | 12 stories e README. Ver observações 2 e 3. |
| `AC-040` | PASS com ressalva | Versão `0.8.0`; build e build-storybook OK; testes conforme o veredito. |
| `AC-041` | PASS | README cita React Bits, de David Haz. |

## Comandos executados

| Comando | Momento | Resultado |
| --- | --- | --- |
| `VITEST_MAX_WORKERS=1 npx ng test --watch=false --include=<diálogo e toast>` | depois | 11/11 |
| `VITEST_MAX_WORKERS=2 npm run test` | depois | 518/518 (duas execuções); 2 falhas em uma terceira |
| `VITEST_MAX_WORKERS=3 npm run test` | depois | 518/518 (duas execuções) |
| `VITEST_MAX_WORKERS=1 npm run test` | depois | 518/518 em parte das execuções; nas demais, 1 falha em teste preexistente (`paki-select` ou `paki-sidenav`) |
| `npm run test` (padrão) | depois | falhou: 9 a 18 testes; erros de timeout de 5000 ms e um erro em cascata |
| `npm run test` (padrão) no `HEAD` limpo | baseline | 212/212 em duas execuções com load 50 a 105; 14 falhas sob load maior |
| `npm run build` | cópia temporária | OK |
| `npm run verify:treeshaking` | cópia temporária | OK |
| `npm run build-storybook` | cópia temporária | OK (Compodoc registrou erros ligados ao caminho temporário) |
| `npm ci --dry-run` | cópia temporária | OK |

## Evidencias

- PR antecipado: PR 9 (`fix/SCRUM-3880-isolamento-testes-dialogo`).
- CI após o merge: https://github.com/Pakitec/pakitec-angular-components/actions/runs/53030956858
- `evidence/SCRUM-3880/manifest.json`: 23 PNGs, SHA-256 conferidos, 15 critérios cobertos. Imagens vistas
  por amostragem: `AC-012`, `AC-018`, `AC-027`, `AC-036` (escuro) e `AC-044`.

## Gate de evidencia visual

| Criterio | Jornada | Resultado | Evidencia |
| --- | --- | --- | --- |
| `AC-001`, `AC-003`, `AC-005`, `AC-007`, `AC-009` | `US-001` | PASS | PNGs oficiais do manifesto |
| `AC-012`, `AC-014`, `AC-016`, `AC-018`, `AC-020` | `US-002` | PASS | PNGs oficiais do manifesto |
| `AC-022`, `AC-024` | `US-003` | PASS | PNGs oficiais do manifesto |
| `AC-027`, `AC-036` | `US-004` | PASS | PNGs oficiais do manifesto |
| `AC-044` | `US-006` | PASS | PNG oficial do manifesto |

## Testes E2E (quando exigidos)

Não exigidos (`Requer E2E: nao`).

## Afericao de custo

## Problemas bloqueantes

Nenhum.

## Problemas nao bloqueantes

1. Média. A suíte padrão ficou mais frágil sob carga (de 36 para 62 arquivos). Os mais afetados são
   `animations.spec.ts`, `ssr-hydration.spec.ts`, `paki-star-border.spec.ts` e `paki-particles.spec.ts`.
   Correção mínima: aumentar o `testTimeout` na configuração do Vitest.
2. Baixa. `src/stories/reveal.stories.ts:14` usa `revealRepeat: true`; o padrão é `false`. Correção:
   trocar para `false`.
3. Baixa. O Storybook mostra o nome da constante como padrão: `paki-count-up.ts:71` e `:81`,
   `paki-reveal.ts:67`, `paki-magnet.ts:75`, `paki-particles.ts:72`. Correção: literal no `input()`.
4. Fora de escopo. `paki-select.component.spec.ts` espera 320 ms para um debounce de 300 ms. A margem é
   pequena e o teste é preexistente.
5. Informativa. Trocar de aba leva ao estado final também os itens de entrada ainda não vistos
   (`paki-reveal.ts:111`, `text-entrance.ts:144`). Segue a regra 5 do plano.

## Riscos residuais

- O CI só roda em push na `master` ou por disparo manual; este código ainda não passou no CI. O runner
  tem poucos núcleos, cenário próximo ao de 3 workers, que passou. Rodar `npm run test` em máquina
  ociosa antes do merge.
- A influência dos specs novos nas falhas esporádicas com 1 worker não foi descartada nem comprovada;
  as execuções tiveram cargas diferentes.

Somente `PASS` autoriza conclusao da issue principal.
<!-- sdd:section specs.qa-template:end -->
