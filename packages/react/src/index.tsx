import { useCallback, useEffect, useRef, type CSSProperties, type Ref } from 'react';
import { defineTimePicker, type HourFormat, type TimePickerElement } from '@serusrex/time-picker';

defineTimePicker();

export type { TimePickerElement, HourFormat };

export interface TimePickerProps {
  /** Controlled value, "HH:mm" (24-hour) or "" / null for empty. */
  value?: string | null;
  /** Starting value when uncontrolled. */
  defaultValue?: string;
  /** Called after OK with the new value ("HH:mm"), or after Clear with "". */
  onChange?: (value: string, event: Event) => void;
  onOpen?: (event: Event) => void;
  onClose?: (event: Event) => void;
  format?: HourFormat;
  minuteStep?: number;
  min?: string;
  max?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  placeholder?: string;
  /** Accessible name of the field (default "Time"). */
  label?: string;
  okLabel?: string;
  cancelLabel?: string;
  clearLabel?: string;
  /** Id of an input to attach to instead of drawing the element's own field. */
  htmlFor?: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<TimePickerElement>;
}

/** React wrapper for <time-picker>. Theme it with the --tp-* CSS variables. */
export function TimePicker({
  value,
  defaultValue,
  onChange,
  onOpen,
  onClose,
  format,
  minuteStep,
  min,
  max,
  disabled,
  required,
  name,
  placeholder,
  label,
  okLabel,
  cancelLabel,
  clearLabel,
  htmlFor,
  id,
  className,
  style,
  ref,
}: TimePickerProps) {
  const elRef = useRef<TimePickerElement | null>(null);
  const handlers = useRef({ onChange, onOpen, onClose });
  handlers.current = { onChange, onOpen, onClose };

  const setRef = useCallback(
    (el: TimePickerElement | null) => {
      elRef.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) (ref as { current: TimePickerElement | null }).current = el;
    },
    [ref],
  );

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const change = (e: Event) => handlers.current.onChange?.(el.value, e);
    const open = (e: Event) => handlers.current.onOpen?.(e);
    const close = (e: Event) => handlers.current.onClose?.(e);
    el.addEventListener('change', change);
    el.addEventListener('open', open);
    el.addEventListener('close', close);
    return () => {
      el.removeEventListener('change', change);
      el.removeEventListener('open', open);
      el.removeEventListener('close', close);
    };
  }, []);

  useEffect(() => {
    if (value !== undefined && elRef.current) elRef.current.value = value ?? '';
  }, [value]);

  return (
    <time-picker
      ref={setRef}
      id={id}
      class={className}
      style={style}
      value={value === undefined ? defaultValue : undefined}
      format={format === undefined ? undefined : String(format)}
      minute-step={minuteStep === undefined ? undefined : String(minuteStep)}
      min={min}
      max={max}
      name={name}
      placeholder={placeholder}
      label={label}
      ok-label={okLabel}
      cancel-label={cancelLabel}
      clear-label={clearLabel}
      for={htmlFor}
      disabled={disabled ? '' : undefined}
      required={required ? '' : undefined}
    />
  );
}

type TimePickerAttributes = {
  ref?: Ref<TimePickerElement>;
  id?: string;
  class?: string;
  style?: CSSProperties;
  value?: string;
  format?: string;
  'minute-step'?: string;
  min?: string;
  max?: string;
  name?: string;
  placeholder?: string;
  label?: string;
  'ok-label'?: string;
  'cancel-label'?: string;
  'clear-label'?: string;
  for?: string;
  disabled?: string;
  required?: string;
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'time-picker': TimePickerAttributes;
    }
  }
}
