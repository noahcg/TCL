import { escapeHtml as e } from '../content.mjs';

export { selectFrame } from '../../assets/lab-select.js';

export function codePanel(language, highlighted, { open = false, copyLabel, exampleLabel } = {}) {
  const label = language.toUpperCase();
  return `<details class="lab-code code-block" data-language="${language}"${open ? ' open' : ''}><summary>${label}</summary><button class="copy" type="button" hidden>${e(copyLabel || 'Copy ' + label)}</button><div data-copy-feedback></div><pre tabindex="0" aria-label="${e(exampleLabel || label + ' example')}">${highlighted}</pre></details>`;
}
