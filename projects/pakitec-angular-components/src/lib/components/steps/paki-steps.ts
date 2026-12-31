import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Indicador de passos de um fluxo linear. É informativo: não navega nem recebe foco. */
@Component({
  selector: 'paki-steps',
  template: `<ol [attr.aria-label]="accessibleLabel()">
    @for (step of steps(); track $index) {
      <li
        [class.done]="$index + 1 < current()"
        [attr.aria-current]="$index + 1 === current() ? 'step' : null"
      >
        <span>{{ step }}</span>
      </li>
    }
  </ol>`,
  styleUrl: './paki-steps.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PakiSteps {
  readonly steps = input.required<readonly string[]>();
  /** Passo atual, a partir de 1. */
  readonly current = input.required<number>();
  /** Nome da lista. O padrão é "Etapa X de N". */
  readonly label = input('');

  protected readonly accessibleLabel = computed(
    () => this.label() || `Etapa ${this.current()} de ${this.steps().length}`,
  );
}
