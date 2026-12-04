import { escapeHtml as e } from '../content.mjs';

export function selectFrame(select) {
  return `<span class="lab-select">${select}<svg viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="m2 5 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span>`;
}

export function codePanel(language, highlighted, { open = false, copyLabel, exampleLabel } = {}) {
  const label = language.toUpperCase();
  return `<details class="lab-code code-block" data-language="${language}"${open ? ' open' : ''}><summary>${label}</summary><button class="copy" type="button" hidden>${e(copyLabel || 'Copy ' + label)}</button><div data-copy-feedback></div><pre tabindex="0" aria-label="${e(exampleLabel || label + ' example')}">${highlighted}</pre></details>`;
}
