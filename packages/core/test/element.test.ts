import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { hourPoint, minutePoint } from '../src/dial.js';
import { defineTimePicker, TimePickerElement } from '../src/time-picker.js';

beforeAll(() => defineTimePicker());

function mount(attrs: Record<string, string> = {}) {
  const el = document.createElement('time-picker');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  const root = el.shadowRoot!;
  const q = <T extends Element = HTMLElement>(sel: string) => root.querySelector(sel) as T;
  return { el, root, q };
}

const pickHour = (el: TimePickerElement, h: number, format: 12 | 24 = 24) => {
  const p = hourPoint(h, format);
  el.pickAt(p.x, p.y);
};
const pickMinute = (el: TimePickerElement, m: number) => {
  const p = minutePoint(m);
  el.pickAt(p.x, p.y);
};

describe('<time-picker>', () => {
  it('registers once and is a TimePickerElement', () => {
    defineTimePicker();
    expect(document.createElement('time-picker')).toBeInstanceOf(TimePickerElement);
  });

  it('shows the value or the placeholder in the field', () => {
    const { el, q } = mount({ placeholder: 'Pick' });
    expect(q('.field .text').textContent).toBe('Pick');
    el.value = '7:05';
    expect(el.value).toBe('07:05');
    expect(q('.field .text').textContent).toBe('07:05');
    el.setAttribute('format', '12');
    expect(q('.field .text').textContent).toBe('7:05 AM');
  });

  it('ignores impossible values', () => {
    const { el } = mount({ value: '25:00' });
    expect(el.value).toBe('');
  });

  it('picks hour then minute and commits on OK with input + change', () => {
    const { el, q } = mount({ value: '08:00' });
    const onInput = vi.fn();
    const onChange = vi.fn();
    el.addEventListener('input', onInput);
    el.addEventListener('change', onChange);

    el.open();
    expect(el.isOpen).toBe(true);
    pickHour(el, 16);
    expect(q('.seg[data-unit="hour"]').textContent).toBe('16');
    q<HTMLElement>('.seg[data-unit="minute"]').click();
    pickMinute(el, 45);
    expect(q('.seg[data-unit="minute"]').textContent).toBe('45');
    expect(el.value).toBe('08:00');

    q<HTMLButtonElement>('.ok').click();
    expect(el.value).toBe('16:45');
    expect(onInput).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledOnce();
    expect(el.isOpen).toBe(false);
  });

  it('Cancel keeps the old value', () => {
    const { el, q } = mount({ value: '08:00' });
    const onChange = vi.fn();
    el.addEventListener('change', onChange);
    el.open();
    pickHour(el, 20);
    q<HTMLButtonElement>('.cancel').click();
    expect(el.value).toBe('08:00');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('typing digits fills the segments', () => {
    const { el, q } = mount();
    el.open();
    const hour = q<HTMLElement>('.seg[data-unit="hour"]');
    const minute = q<HTMLElement>('.seg[data-unit="minute"]');
    for (const key of ['2', '1']) hour.dispatchEvent(new KeyboardEvent('keydown', { key }));
    for (const key of ['3', '0']) minute.dispatchEvent(new KeyboardEvent('keydown', { key }));
    minute.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(el.value).toBe('21:30');
  });

  it('arrow keys move by the minute step', () => {
    const { el, q } = mount({ value: '10:00', 'minute-step': '15' });
    el.open();
    const minute = q<HTMLElement>('.seg[data-unit="minute"]');
    minute.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    expect(minute.textContent).toBe('45');
  });

  it('12-hour format: AM/PM switch', () => {
    const { el, q } = mount({ format: '12', value: '09:00' });
    el.open();
    expect(q('.period').hidden).toBe(false);
    q<HTMLElement>('[data-period="PM"]').click();
    q<HTMLButtonElement>('.ok').click();
    expect(el.value).toBe('21:00');
  });

  it('respects min and max', () => {
    const { el, q } = mount({ value: '09:00', min: '08:00', max: '17:00' });
    el.open();
    pickHour(el, 20);
    expect(q('.seg[data-unit="hour"]').textContent).toBe('09');
    const disabled = [...q('.labels').querySelectorAll('text.disabled')].map((t) => t.textContent);
    expect(disabled).toContain('20');
    expect(disabled).not.toContain('12');
  });

  it('does not open when disabled', () => {
    const { el } = mount({ disabled: '' });
    el.open();
    expect(el.isOpen).toBe(false);
  });

  it('marks off-grid minutes with a dot on the knob', () => {
    const { el, q } = mount({ value: '10:07' });
    el.open();
    q<HTMLElement>('.seg[data-unit="minute"]').click();
    expect(q<SVGElement>('.knob-dot').style.display).toBe('');
    pickMinute(el, 10);
    expect(q<SVGElement>('.knob-dot').style.display).toBe('none');
  });
});

describe('<time-picker for="...">', () => {
  function mountWithInput(pickerAttrs: Record<string, string> = {}, inputAttrs: Record<string, string> = {}) {
    const input = document.createElement('input');
    input.id = 'start';
    for (const [k, v] of Object.entries(inputAttrs)) input.setAttribute(k, v);
    document.body.append(input);
    const el = document.createElement('time-picker');
    for (const [k, v] of Object.entries({ for: 'start', ...pickerAttrs })) el.setAttribute(k, v);
    document.body.append(el);
    const root = el.shadowRoot!;
    const q = <T extends Element = HTMLElement>(sel: string) => root.querySelector(sel) as T;
    return { el: el as TimePickerElement, input, q };
  }

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('opens from a click on the bound input', () => {
    const { el, input } = mountWithInput();
    input.click();
    expect(el.isOpen).toBe(true);
  });

  it('opens from Enter, Space and Alt+ArrowDown on the bound input', () => {
    for (const key of ['Enter', ' ']) {
      const { el, input } = mountWithInput();
      input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      expect(el.isOpen).toBe(true);
      document.body.innerHTML = '';
    }
    const { el, input } = mountWithInput();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }));
    expect(el.isOpen).toBe(true);
  });

  it('reads the starting time from the input value', () => {
    const { el, q } = mountWithInput({}, { value: '14:20' });
    el.open();
    expect(q('.seg[data-unit="hour"]').textContent).toBe('14');
    expect(q('.seg[data-unit="minute"]').textContent).toBe('20');
  });

  it('OK writes "HH:mm" to the input and fires bubbling input + change on it', () => {
    const { el, input, q } = mountWithInput();
    const onInput = vi.fn();
    const onChange = vi.fn();
    input.addEventListener('input', onInput);
    input.addEventListener('change', onChange);
    el.open();
    pickHour(el, 9);
    q<HTMLElement>('.seg[data-unit="minute"]').click();
    pickMinute(el, 15);
    q<HTMLButtonElement>('.ok').click();
    expect(input.value).toBe('09:15');
    expect(onInput).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledOnce();
    expect(el.value).toBe('09:15');
  });

  it('Cancel leaves the input unchanged', () => {
    const { el, input, q } = mountWithInput({}, { value: '10:00' });
    el.open();
    pickHour(el, 5);
    q<HTMLButtonElement>('.cancel').click();
    expect(input.value).toBe('10:00');
  });

  it('still works when the input is added after the picker', () => {
    const el = document.createElement('time-picker');
    el.setAttribute('for', 'late');
    document.body.append(el);
    const input = document.createElement('input');
    input.id = 'late';
    document.body.append(input);
    input.click();
    expect((el as TimePickerElement).isOpen).toBe(true);
  });

  it('does not open when the bound input is disabled', () => {
    const { el, input } = mountWithInput({}, { disabled: '' });
    input.click();
    expect(el.isOpen).toBe(false);
  });

  it('submits no form value of its own when for is set', () => {
    const form = document.createElement('form');
    const input = document.createElement('input');
    input.id = 'start2';
    input.name = 'start2';
    form.append(input);
    const el = document.createElement('time-picker');
    el.setAttribute('for', 'start2');
    el.setAttribute('name', 'picker');
    form.append(el);
    document.body.append(form);
    const data = new FormData(form);
    expect(data.has('picker')).toBe(false);
  });

  it('restores normal field behaviour when for is removed', () => {
    const { el, q } = mountWithInput();
    el.value = '10:00';
    el.removeAttribute('for');
    q<HTMLButtonElement>('.field').click();
    expect(el.isOpen).toBe(true);
  });
});

describe('dialog clicks do not leak to the page', () => {
  function mountInParent(attrs: Record<string, string> = {}) {
    const parent = document.createElement('div');
    document.body.append(parent);
    const el = document.createElement('time-picker');
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    parent.append(el);
    const root = el.shadowRoot!;
    const q = <T extends Element = HTMLElement>(sel: string) => root.querySelector(sel) as T;
    return { parent, el: el as TimePickerElement, q };
  }

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('OK, Cancel, a dial number and the backdrop do not reach a parent click listener', () => {
    const { parent, el, q } = mountInParent({ value: '08:00' });
    const onParentClick = vi.fn();
    parent.addEventListener('click', onParentClick);

    el.open();
    q<HTMLButtonElement>('.ok').click();
    expect(onParentClick).not.toHaveBeenCalled();

    el.open();
    q<HTMLButtonElement>('.cancel').click();
    expect(onParentClick).not.toHaveBeenCalled();

    el.open();
    const p = hourPoint(16, 24);
    el.pickAt(p.x, p.y);
    q<SVGTextElement>('.labels text.selected')?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    expect(onParentClick).not.toHaveBeenCalled();
    el.close();

    el.open();
    q<HTMLDialogElement>('dialog').click();
    expect(onParentClick).not.toHaveBeenCalled();
  });

  it('a parent that opens the picker on click does not get reopened by OK or Cancel bubbling', () => {
    const parent = document.createElement('div');
    const input = document.createElement('input');
    input.id = 'start';
    const el = document.createElement('time-picker');
    el.setAttribute('for', 'start');
    parent.append(input, el);
    parent.addEventListener('click', () => el.open());
    document.body.append(parent);
    const root = el.shadowRoot!;
    const q = <T extends Element = HTMLElement>(sel: string) => root.querySelector(sel) as T;

    input.click();
    expect(el.isOpen).toBe(true);
    pickHour(el, 9);
    q<HTMLElement>('.seg[data-unit="minute"]').click();
    pickMinute(el, 30);
    q<HTMLButtonElement>('.ok').click();
    expect(el.isOpen).toBe(false);
    expect(input.value).toBe('09:30');

    input.click();
    expect(el.isOpen).toBe(true);
    pickHour(el, 5);
    q<HTMLButtonElement>('.cancel').click();
    expect(el.isOpen).toBe(false);
    expect(input.value).toBe('09:30');
  });

  it('a click on the field button (no for) still bubbles to the parent', () => {
    const { parent, q } = mountInParent();
    const onParentClick = vi.fn();
    parent.addEventListener('click', onParentClick);
    q<HTMLButtonElement>('.field').click();
    expect(onParentClick).toHaveBeenCalledOnce();
  });
});

describe('Clear', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('empties the value with input + change and closes', () => {
    const { el, q } = mount({ value: '08:00' });
    const onInput = vi.fn();
    const onChange = vi.fn();
    el.addEventListener('input', onInput);
    el.addEventListener('change', onChange);
    el.open();
    q<HTMLButtonElement>('.clear').click();
    expect(el.value).toBe('');
    expect(el.isOpen).toBe(false);
    expect(onInput).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('is disabled when required or already empty, and takes a custom label', () => {
    const required = mount({ value: '08:00', required: '' });
    required.el.open();
    expect(required.q<HTMLButtonElement>('.clear').disabled).toBe(true);
    required.el.close();

    const empty = mount({ 'clear-label': 'Remove' });
    empty.el.open();
    expect(empty.q<HTMLButtonElement>('.clear').disabled).toBe(true);
    expect(empty.q('.clear').textContent).toBe('Remove');
  });

  it('empties the attached input, unless that input is required', () => {
    const input = document.createElement('input');
    input.id = 'clr';
    input.value = '09:30';
    document.body.append(input);
    const { el, q } = mount({ for: 'clr' });
    const onChange = vi.fn();
    input.addEventListener('change', onChange);
    el.open();
    q<HTMLButtonElement>('.clear').click();
    expect(input.value).toBe('');
    expect(onChange).toHaveBeenCalledOnce();

    input.value = '09:30';
    input.required = true;
    el.open();
    expect(q<HTMLButtonElement>('.clear').disabled).toBe(true);
  });

  it('keys pressed inside the dialog do not reach the page', () => {
    const { el, q } = mount({ value: '08:00' });
    const onKey = vi.fn();
    document.addEventListener('keydown', onKey);
    el.open();
    q('.seg[data-unit="hour"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    q('.ok').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    expect(onKey).not.toHaveBeenCalled();
    document.removeEventListener('keydown', onKey);
  });
});
