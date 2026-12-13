import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Icon } from '../icon/icon';
import { IconName } from '../icon/icons';

export interface DropdownOption {
  id: string;
  label: string;
}

let nextId = 0;

/**
 * Dashed-border dropdown from the Stitch design ("Inochi signature").
 * Closes on outside click / Escape, supports Arrow keys, Home and End.
 */
@Component({
  selector: 'app-dropdown',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative',
    '(document:click)': 'onDocumentClick($event)',
    '(keydown.escape)': 'close(true)',
  },
  template: `
    <button
      type="button"
      aria-haspopup="menu"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="menuId"
      (click)="toggle()"
      (keydown.arrowdown)="openAndFocus($event)"
      class="inline-flex w-full items-center justify-between rounded-base border border-dashed border-light-outline bg-light-surface py-gutter-sm font-body text-light-on-surface transition-colors duration-state-change ease-state-change hover:border-light-primary hover:bg-light-surface-container-low"
      [class]="compact() ? 'gap-gutter-xs px-gutter-sm text-label-sm' : 'gap-gutter-lg px-gutter-md text-label-lg'"
    >
      <span class="inline-flex items-center gap-gutter-xs">
        @if (icon(); as iconName) {
          <app-icon [name]="iconName" class="text-title-md text-light-on-surface-variant" />
        }
        <span>{{ buttonLabel() }}</span>
      </span>
      <app-icon
        name="expand-more"
        class="text-title-md text-light-on-surface-variant transition-transform duration-state-change"
        [class.rotate-180]="open()"
      />
    </button>

    @if (open()) {
      <ul
        role="menu"
        [id]="menuId"
        [attr.aria-label]="ariaLabel()"
        (keydown)="onMenuKeydown($event)"
        class="absolute z-20 mt-gutter-xs w-56 rounded-base border border-light-outline-variant bg-light-surface py-gutter-xs"
        [class.right-0]="align() === 'end'"
        [class.left-0]="align() === 'start'"
      >
        @for (option of options(); track option.id) {
          <li role="none">
            <button
              type="button"
              role="menuitemradio"
              [attr.aria-checked]="option.id === value()"
              (click)="select(option)"
              class="w-full px-gutter-md py-gutter-sm text-left font-body text-body-md text-light-on-surface hover:bg-light-surface-container-low focus-visible:bg-light-surface-container-low"
              [class.font-semibold]="option.id === value()"
              [class.text-light-primary]="option.id === value()"
            >
              {{ option.label }}
            </button>
          </li>
        }
      </ul>
    }
  `,
})
export class Dropdown {
  readonly options = input.required<readonly DropdownOption[]>();
  readonly value = input.required<string>();
  /** Text of the trigger button, e.g. "Giá: Tất cả". */
  readonly buttonLabel = input.required<string>();
  readonly ariaLabel = input<string>();
  readonly icon = input<IconName>();
  readonly align = input<'start' | 'end'>('start');
  /** Smaller trigger for the mobile filter bar. */
  readonly compact = input(false);
  readonly selected = output<string>();

  protected readonly open = signal(false);
  protected readonly menuId = `dropdown-menu-${nextId++}`;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly selectedIndex = computed(() =>
    Math.max(
      0,
      this.options().findIndex((o) => o.id === this.value()),
    ),
  );

  protected toggle(): void {
    if (this.open()) {
      this.close(false);
    } else {
      this.open.set(true);
    }
  }

  protected openAndFocus(event: Event): void {
    event.preventDefault();
    this.open.set(true);
    this.focusItem(this.selectedIndex());
  }

  protected close(restoreFocus: boolean): void {
    if (!this.open()) return;
    this.open.set(false);
    if (restoreFocus) this.host.nativeElement.querySelector('button')?.focus();
  }

  protected select(option: DropdownOption): void {
    this.selected.emit(option.id);
    this.close(true);
  }

  protected onDocumentClick(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    const items = this.items();
    const current = items.indexOf(document.activeElement as HTMLElement);
    let next: number | null = null;
    if (event.key === 'ArrowDown') next = (current + 1) % items.length;
    else if (event.key === 'ArrowUp') next = (current - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else if (event.key === 'Tab') this.open.set(false);
    if (next !== null) {
      event.preventDefault();
      items[next]?.focus();
    }
  }

  private items(): HTMLElement[] {
    return Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[role="menuitemradio"]'));
  }

  private focusItem(index: number): void {
    afterNextRender(() => this.items()[index]?.focus(), { injector: this.injector });
  }
}
