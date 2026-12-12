import '@serusrex/time-picker/define';

for (const out of document.querySelectorAll<HTMLElement>('.out[data-for]')) {
  const picker = document.getElementById(out.dataset['for']!) as HTMLElementTagNameMap['time-picker'];
  const show = () => (out.textContent = `value: "${picker.value}"`);
  picker.addEventListener('change', show);
  show();
}

const myInput = document.getElementById('my-input') as HTMLInputElement;
const myInputOut = document.getElementById('my-input-out')!;
const showMyInput = () => (myInputOut.textContent = `value: "${myInput.value}"`);
myInput.addEventListener('change', showMyInput);
showMyInput();

const form = document.getElementById('form') as HTMLFormElement;
const formOut = document.getElementById('form-out')!;
form.addEventListener('submit', (e) => {
  e.preventDefault();
  formOut.textContent = `submitted start = "${new FormData(form).get('start')}"`;
});
form.addEventListener('reset', () => (formOut.textContent = ''));
