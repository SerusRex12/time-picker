# time-picker

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-ffdd00?style=flat&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/serusrex12)

A clock-dial time picker as a standard Web Component, `<time-picker>`, with thin wrappers for Angular and React.

- Works in any framework, or none: it is a browser custom element.
- 24-hour (two rings: 1–12 outside, 13–23 and 00 inside) or 12-hour with AM/PM.
- Drag or tap on the dial, or type digits; arrow keys step; Enter confirms, Escape cancels.
- Minute steps, `min` / `max` (including overnight ranges such as 22:00–06:00).
- Form-associated: `name`, `required`, validation and reset work like a native input.
- Themed with CSS custom properties, no framework theme needed.

| Package | What |
|---|---|
| `@serusrex/time-picker` | The element |
| `@serusrex/time-picker-angular` | Directive for `formControlName`, `formControl`, `ngModel` |
| `@serusrex/time-picker-react` | `<TimePicker>` component |

## Plain HTML / any framework

```bash
npm install @serusrex/time-picker
```

```js
import '@serusrex/time-picker/define'; // registers <time-picker>
```

```html
<time-picker name="start" value="08:30" minute-step="5" min="06:00" max="18:00"></time-picker>
```

```js
document.querySelector('time-picker').addEventListener('change', (e) => console.log(e.target.value)); // "16:45"
```

Another tag name: `import { defineTimePicker } from '@serusrex/time-picker'; defineTimePicker('my-time-picker');`

### Attributes / properties

| Attribute | Property | |
|---|---|---|
| `value` | `value` | `"HH:mm"` (24-hour) or `""`. Also accepts `"h:mm AM"` when set. |
| `format` | `format` | `24` (default) or `12` |
| `minute-step` | `minuteStep` | 1–60, default 1 |
| `min`, `max` | `min`, `max` | `"HH:mm"`; `min` later than `max` means an overnight range |
| `disabled`, `required` | same | booleans |
| `placeholder` | `placeholder` | shown when empty, default `--:--` |
| `name` | | form field name |
| `label` | | accessible name of the field, default "Time" |
| `ok-label`, `cancel-label`, `clear-label` | | button texts |
| `for` | `for` | id of an input to attach to instead of drawing its own field — see [Attach to your own input](#attach-to-your-own-input) |

Methods: `open()`, `close()`. Read-only: `isOpen`, `valueAsMinutes`, `validity`, `checkValidity()`, `reportValidity()`.

The dialog's **Clear** button empties the value. It is disabled when the field is `required` (on `<time-picker>`, or on the input named by `for`) and when there is nothing to clear. With Angular reactive forms, put the `required` attribute on the field too: the picker cannot see `Validators.required`.

Events: `input` and `change` after OK or Clear; `open` and `close` around the dialog.

### Theming

Adapts to `prefers-color-scheme: dark` on its own, with no setup. Override any
`--tp-*` below — on the element, an ancestor, or inline — to use your own
colors instead; your value wins in both light and dark, since it's set
outside the component's own shadow-DOM styles:

```css
time-picker {
  --tp-primary: #55aaaa;          /* hand, selected number, OK button */
  --tp-on-primary: #fff;
  --tp-surface: #fff;             /* field and dialog background */
  --tp-on-surface: #1f2328;
  --tp-muted: #6b7280;            /* placeholder */
  --tp-border: #d0d7de;
  --tp-dial-bg: #eef1f5;
  --tp-segment-bg: #eef1f5;       /* hour/minute boxes in the header */
  --tp-segment-active-bg: ...;    /* the box being edited */
  --tp-segment-active-color: ...;
  --tp-radius: 8px;               /* 0 for square corners */
  --tp-font: inherit;
  --tp-backdrop: rgba(0, 0, 0, .32);
  --tp-shadow: 0 10px 30px rgba(0, 0, 0, .18);
}
```

Parts for anything else: `field`, `dialog`, `header`, `dial`, `actions`, `ok`, `cancel`, `clear` (e.g. `time-picker::part(field) { height: 40px; }`).

### Attach to your own input

Already have your own styled input, with its own label, validation and form binding (Material, Bootstrap, Tailwind forms, or your own design system)? Set `for` to its `id` and the picker draws no field of its own — it just opens the clock dialog on that input, and writes the result back to it.

```html
<input id="start" readonly />
<time-picker for="start" minute-step="15"></time-picker>
```

The input opens the dialog on click, Enter, Space or Alt+ArrowDown; reads its starting time from `input.value`; and on OK writes `"HH:mm"` to it and fires bubbling `input` and `change` events on it, so framework bindings pick it up like any other input change. The `<time-picker>` itself still updates its own `value` and fires its own `input`/`change`, but submits no value of its own to a form — the input it's attached to carries that.

Angular, with `formControlName` on the input itself:

```html
<input id="start" formControlName="start" readonly />
<time-picker for="start"></time-picker>
```

React:

```tsx
<input id="start" readOnly />
<TimePicker htmlFor="start" />
```

## Angular

```bash
npm install @serusrex/time-picker @serusrex/time-picker-angular
```

```ts
import { TimePicker } from '@serusrex/time-picker-angular';

@Component({
  imports: [ReactiveFormsModule, TimePicker],
  template: `<time-picker formControlName="start" minuteStep="15" format="24"></time-picker>`,
})
```

The form value is `"HH:mm"`, or `null` when empty. No `CUSTOM_ELEMENTS_SCHEMA` needed. `#p="timePicker"` gives `p.element` for `open()` etc.

## React

```bash
npm install @serusrex/time-picker @serusrex/time-picker-react
```

```tsx
import { TimePicker } from '@serusrex/time-picker-react';

const [start, setStart] = useState('08:30');
<TimePicker value={start} onChange={setStart} minuteStep={5} />;
```

React 19 or later.

## Development

```bash
npm install
npm test          # core tests (vitest + happy-dom)
npm run demo      # demo page against the sources
npm run build     # core, then Angular (ng-packagr), then React
```

The Angular package is published from `packages/angular/dist` (ng-packagr writes its own package.json there).

## Changelog

- **0.3.1** — Fixed the doubled border on the hour box when the dialog opens.
- **0.3.0** — Added a Clear button to the dialog (disabled on required or empty fields) and the `clear-label` attribute. Fixed key presses inside the dialog (Escape, Enter) reaching the page, which could close a surrounding modal.
- **0.2.1** — Fixed clicks inside the open dialog (OK, Cancel, the dial, the backdrop) leaking out to the page. This broke layouts where a clickable wrapper opens the picker, since the OK/Cancel click would bubble up and reopen it immediately.
- **0.2.0** — Added `for`, to attach the dialog to an existing input instead of drawing the element's own field.

## License

MIT © SerusRex12
