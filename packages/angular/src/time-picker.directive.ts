import { Directive, ElementRef, Input, booleanAttribute, forwardRef, inject, numberAttribute } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { defineTimePicker, type HourFormat, type TimePickerElement } from '@serusrex/time-picker';

defineTimePicker();

/**
 * Angular side of <time-picker>: makes the element a known element (no
 * CUSTOM_ELEMENTS_SCHEMA needed), forwards its inputs, and plugs it into
 * reactive and template forms (formControlName, formControl, ngModel).
 * The form value is "HH:mm", or null when empty.
 */
@Directive({
  selector: 'time-picker',
  standalone: true,
  exportAs: 'timePicker',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => TimePicker), multi: true }],
  host: {
    '(change)': 'handleChange()',
    '(close)': 'handleTouched()',
  },
})
export class TimePicker implements ControlValueAccessor {
  /** The element itself, for open(), close() and its other properties. */
  readonly element: TimePickerElement = inject<ElementRef<TimePickerElement>>(ElementRef).nativeElement;

  private onChange: (value: string | null) => void = () => {};
  private onTouched: () => void = () => {};

  @Input() set format(v: HourFormat | `${HourFormat}`) {
    this.element.format = Number(v) === 12 ? 12 : 24;
  }
  @Input({ transform: numberAttribute }) set minuteStep(v: number) {
    this.element.minuteStep = v;
  }
  @Input() set min(v: string | null | undefined) {
    this.element.min = v ?? '';
  }
  @Input() set max(v: string | null | undefined) {
    this.element.max = v ?? '';
  }
  @Input() set placeholder(v: string | null | undefined) {
    this.element.placeholder = v ?? '';
  }
  @Input({ transform: booleanAttribute }) set required(v: boolean) {
    this.element.required = v;
  }
  @Input({ transform: booleanAttribute }) set disabled(v: boolean) {
    this.element.disabled = v;
  }
  @Input('for') set for(v: string | null | undefined) {
    this.element.for = v ?? '';
  }

  writeValue(value: string | null | undefined): void {
    this.element.value = value ?? '';
  }
  registerOnChange(fn: (value: string | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.element.disabled = isDisabled;
  }

  protected handleChange(): void {
    this.onChange(this.element.value || null);
  }
  protected handleTouched(): void {
    this.onTouched();
  }
}
