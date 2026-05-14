import {
  Component,
  ElementRef,
  forwardRef,
  HostListener,
  Input,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface CustomSelectOption<T = string> {
  label: string;
  value: T;
}

@Component({
  selector: 'app-custom-select',
  templateUrl: './custom-select.component.html',
  styleUrl: './custom-select.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomSelectComponent),
      multi: true,
    },
  ],
})
export class CustomSelectComponent implements ControlValueAccessor {
  @Input() options: CustomSelectOption[] = [];
  @Input() placeholder = 'Selecciona una opción';
  @Input() disabled = false;
  @Input() allowEmpty = false;
  @Input() emptyLabel = 'Todos';

  isOpen = false;
  value: string | number | null = null;
  highlightedIndex = -1;

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private readonly elementRef: ElementRef<HTMLElement>) {}

  writeValue(value: any): void {
    this.value = value ?? null;
    this.syncHighlightedIndex();
  }

  registerOnChange(fn: (value: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  get displayLabel(): string {
    if (
      this.allowEmpty &&
      (this.value === '' || this.value === null || this.value === undefined)
    ) {
      return this.emptyLabel;
    }

    const match = this.options.find((option) => option.value === this.value);
    return match?.label ?? this.placeholder;
  }

  get computedOptions(): CustomSelectOption[] {
    return this.allowEmpty
      ? [{ label: this.emptyLabel, value: '' }, ...this.options]
      : this.options;
  }

  toggleDropdown(): void {
    if (this.disabled) return;

    this.isOpen = !this.isOpen;

    if (this.isOpen) {
      this.syncHighlightedIndex();
    } else {
      this.onTouched();
    }
  }

  openDropdown(): void {
    if (this.disabled) return;

    this.isOpen = true;
    this.syncHighlightedIndex();
  }

  closeDropdown(): void {
    if (!this.isOpen) return;

    this.isOpen = false;
    this.highlightedIndex = -1;
    this.onTouched();
  }

  selectOption(option: CustomSelectOption): void {
    if (this.disabled) return;

    this.value = option.value as string | number;
    this.onChange(this.value);
    this.onTouched();
    this.closeDropdown();
  }

  isSelected(option: CustomSelectOption): boolean {
    return option.value === this.value;
  }

  trackByOption(_index: number, option: CustomSelectOption): string {
    return `${option.label}-${String(option.value)}`;
  }

  private syncHighlightedIndex(): void {
    const index = this.computedOptions.findIndex(
      (option) => option.value === this.value,
    );

    this.highlightedIndex = index >= 0 ? index : 0;
  }

  private moveHighlight(direction: 1 | -1): void {
    const options = this.computedOptions;
    if (!options.length) return;

    if (!this.isOpen) {
      this.openDropdown();
      return;
    }

    if (this.highlightedIndex < 0) {
      this.highlightedIndex = 0;
      return;
    }

    const nextIndex = this.highlightedIndex + direction;

    if (nextIndex < 0) {
      this.highlightedIndex = options.length - 1;
      return;
    }

    if (nextIndex >= options.length) {
      this.highlightedIndex = 0;
      return;
    }

    this.highlightedIndex = nextIndex;
  }

  private selectHighlighted(): void {
    const option = this.computedOptions[this.highlightedIndex];
    if (!option) return;

    this.selectOption(option);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.closeDropdown();
    }
  }

  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (this.disabled) return;

    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (this.isOpen) {
          this.selectHighlighted();
        } else {
          this.openDropdown();
        }
        break;

      case 'ArrowDown':
        event.preventDefault();
        this.moveHighlight(1);
        break;

      case 'ArrowUp':
        event.preventDefault();
        this.moveHighlight(-1);
        break;

      case 'Escape':
        event.preventDefault();
        this.closeDropdown();
        break;

      case 'Tab':
        this.closeDropdown();
        break;
    }
  }
}