const motion = matchMedia('(prefers-reduced-motion: reduce)');
const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
const shown = (element, property) => getComputedStyle(element).getPropertyValue(property).trim();
const set = (element, property, value) => {
  if (value === null) element.style.removeProperty(property);
  else element.style.setProperty(property, value);
};
const hex = rgb => '#' + rgb.map(channel => channel.toString(16).padStart(2, '0')).join('');
const srgb = color => {
  paint.fillStyle = '#000';
  paint.fillStyle = color;
  paint.clearRect(0, 0, 1, 1);
  paint.fillRect(0, 0, 1, 1);
  return Array.from(paint.getImageData(0, 0, 1, 1).data).slice(0, 3);
};
const lightness = rgb => rgb.reduce((total, value, index) => {
  const channel = value / 255;
  return total + [0.2126, 0.7152, 0.0722][index] *
    (channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
}, 0);
function contrast(foreground, background) {
  const a = lightness(srgb(foreground)) + .05;
  const b = lightness(srgb(background)) + .05;
  return Math.max(a, b) / Math.min(a, b);
}
const contrastingText = background => contrast('#fff', background) >= 4.5 ? '#fff' : '#000';
const cssBlock = (selector, properties) => {
  const declarations = Object.entries(properties).filter(([, value]) => value !== null);
  return declarations.length ? `${selector} {\n${declarations.map(([name, value]) => `  ${name}: ${value};`).join('\n')}\n}\n\n` : '';
};

const themeProperties = ['--surface', '--surface-raised', '--text', '--accent', '--on-accent', '--border'];
const resolvedTheme = element => Object.fromEntries(themeProperties.map(name => [name, shown(element, name)]));

const buttons = {
  Primary: {},
  Secondary: { bg: '#f5e8d2', fg: '#433227' },
  Outline: { bg: '#fff7e8', fg: '#75331b', border: 2 },
  Compact: { block: .25, inline: .75, size: .875, gap: .25 },
  Large: { block: 1.2, inline: 1.9, size: 1.35, gap: .75 },
  Pill: { radius: 4, inline: 1.65 },
};
const configurations = {
  reading: {},
  night: { theme: 'after', 'accent-on': true, accent: '#f2ac6b', density: 1.2, radius: 16, type: 110, duration: 850 },
  compact: { theme: 'golden', density: .75, space: 12, radius: 4, type: 95, padding: 8, width: 480, reduce: true },
};

function start(figure) {
  const $ = selector => figure.querySelector(selector);
  const all = selector => [...figure.querySelectorAll(selector)];
  const stage = $('.cp-stage');
  const form = $('.cp-controls');
  const controls = form ? [...form.elements].filter(element => element.name) : [];
  const fields = Object.fromEntries(controls.map(control => [control.name, control]));
  const value = name => fields[name].type === 'checkbox' ? fields[name].checked : fields[name].value;
  const label = name => fields[name].selectedOptions[0].textContent;
  const type = figure.dataset.cp;
  const presetButtons = all('[data-preset]');
  const source = $('[data-configuration]');
  const readout = text => { $('[data-readout]').textContent = text; };
  const config = [];
  const apply = (selector, properties, target = $(selector)) => {
    Object.entries(properties).forEach(([property, val]) => set(target, property, val));
    config.push(cssBlock(selector, properties));
  };
  const showCard = () => {
    const card = $('.cp-card');
    const width = $('.cp-container').getBoundingClientRect().width;
    return `${Math.round(width)}px measured · ${shown(card, '--card-breakpoint')} · ${shown(card, '--card-layout')} · --card-columns: ${shown(card, '--card-columns')} · --card-gap: ${shown(card, '--card-gap')} · --heading-size: ${shown(card, '--heading-size')}`;
  };
  const fallback = control => control.type === 'checkbox' ? control.defaultChecked
    : control.tagName === 'SELECT' ? ([...control.options].find(option => option.defaultSelected) || control.options[0]).value
    : control.defaultValue;
  function assign(control, setting = fallback(control)) {
    if (control.type === 'checkbox') control.checked = setting;
    else control.value = setting;
  }

  const handlers = {
    inheritance() {
      for (const name of ['root', 'parent', 'component']) {
        const local = name === 'root' || value(name + '-on');
        if (name !== 'root') fields[name].disabled = !local;
        const target = $('.cp-' + name);
        apply('.cp-' + name, { '--sample-accent': local ? value(name) : null }, target);
        const indicator = local ? name === 'root' ? 'Declared here' : 'Local override' : 'Inherited';
        $('[data-node="' + name + '"]').textContent = indicator + ' · ' + shown(target, '--sample-accent');
      }
    },
    button() {
      apply('.cp-config-button', {
        '--button-bg': value('bg'), '--button-color': value('fg'), '--button-inline': value('inline') + 'rem',
        '--button-block': value('block') + 'rem', '--button-radius': value('radius') + 'rem',
        '--button-border-width': value('border') + 'px', '--button-size': value('size') + 'rem',
        '--button-icon': value('icon') ? 'inline' : 'none', '--button-gap': value('gap') + 'rem',
      });
      const ratio = contrast(value('fg'), value('bg'));
      readout(`Text contrast: ${ratio.toFixed(2)}:1 · ${ratio >= 4.5 ? 'Pass' : 'Fail'} for WCAG AA normal text.`);
    },
    theme() {
      const parent = $('.cp-theme-boundary');
      const nested = $('.cp-nested');
      const inherits = value('inner') === 'inherit';
      parent.dataset.theme = value('outer');
      $('[data-parent-theme]').textContent = '· ' + label('outer');
      if (inherits) delete nested.dataset.theme;
      else nested.dataset.theme = value('inner');
      const status = inherits ? `Inherits ${label('outer')} from the parent.` : `Uses its own ${label('inner')} theme.`;
      const caption = $('[data-nested-theme]');
      if (caption.textContent !== status) caption.textContent = status;
      config.push(cssBlock('.cp-theme-boundary', resolvedTheme(parent)));
      if (!inherits) config.push(cssBlock('.cp-nested', resolvedTheme(nested)));
    },
    density() {
      apply('.cp-collection', { '--density': value('density') });
      readout(`Collection padding: ${shown($('.cp-collection'), 'padding-top')} · Row padding: ${shown($('[data-record]'), 'padding-top')} · Toolbar gap: ${shown($('.cp-toolbar'), 'gap')}.`);
    },
    states() {
      const active = [];
      const report = (selector, element) => active.push(`${selector} → background ${hex(srgb(shown(element, 'background-color')))}, border ${hex(srgb(shown(element, 'border-top-color')))}, text ${hex(srgb(shown(element, 'color')))}`);
      if ($('[data-state="option"] input').checked) report(':has(:checked)', $('[data-state="option"]'));
      const field = $('[data-state="field"]');
      if (field.matches(':focus-within')) report(':focus-within', field);
      const focused = stage.querySelector(':focus-visible');
      if (focused) active.push(`:focus-visible → outline ${shown(focused, 'outline-color')}`);
      if (field.dataset.invalid === 'true') report(CSS.supports('selector(:user-invalid)') && field.querySelector('input').matches(':user-invalid') ? ':user-invalid' : 'Invalid email', field);
      if ($('[data-state="disabled"]').disabled) report(':disabled', $('[data-state="disabled"]'));
      const disclosure = $('[data-state="disclosure"]');
      if (disclosure.open) report('[open] (expanded)', disclosure);
      const expanded = $('.cp-expand[aria-expanded="true"]');
      if (expanded) report('[aria-expanded="true"]', expanded);
      const selected = $('[aria-current="page"]');
      report(`[aria-current="page"] (${selected.textContent})`, selected);
      readout(active.join(' · '));
    },
    typed() {
      figure.dataset.reduced = value('reduce');
      const duration = value('duration') + 'ms';
      const easing = value('easing');
      apply('.cp-record, .cp-angle', { '--cp-duration': duration, '--cp-ease': easing }, stage);
      all('.cp-record').forEach((record, i) => {
        const property = i === 0 ? '--tcl-cp-progress' : '--cp-untyped-progress';
        const target = record.dataset.progress || '35';
        config.push(cssBlock(i === 0 ? '.cp-registered' : '.cp-unregistered', { [property]: target + '%' }));
      });
      config.push(cssBlock('.cp-angle', { '--tcl-cp-angle': $('.cp-angle').dataset.angle || '20deg' }));
      if (value('reduce')) config.push('/* Preview override. The OS reduced-motion query also applies. */\n.cp-record, .cp-angle { transition-duration: 0ms; }\n\n');
      const amount = $('.cp-record').dataset.progress || '35';
      readout(`Applied progress: ${amount}% · Next target: ${value('progress')}% · ${motion.matches || value('reduce') ? 'Reduced motion' : `${duration}, ${easing}`}. Play alternates between 0% and the target so it can be replayed.`);
    },
    container() {
      apply('.cp-container', { '--cp-width': value('width') + 'px' });
      $('[data-drag]').hidden = stage.clientWidth < 300;
      readout(showCard());
    },
    palette() {
      apply('.cp-palette', { '--accent': value('accent') });
      all('[data-swatch]').forEach(swatch => {
        $('[data-color="' + swatch.dataset.swatch + '"]').textContent = hex(srgb(shown(swatch, 'background-color')));
      });
      fields.hex.setAttribute('aria-invalid', String(!/^#[\da-f]{6}$/i.test(value('hex'))));
      const ui = $('.cp-palette-ui');
      const button = $('.cp-palette-ui .cp-button');
      const bodyText = contrast(shown(ui, 'color'), shown(ui, 'background-color'));
      const buttonText = contrast(shown(button, 'color'), shown(button, 'background-color'));
      const boundary = contrast(shown(button, 'border-top-color'), shown(ui, 'background-color'));
      const result = (ratio, threshold) => ratio >= threshold ? 'pass' : 'fail';
      const text = (name, ratio) => `${name}: ${ratio.toFixed(2)}:1 · Normal text AA ${result(ratio, 4.5)} · Large text AA ${result(ratio, 3)}`;
      readout(`${text('Panel text', bodyText)}. ${text('Button text', buttonText)}. Button boundary against the panel: ${boundary.toFixed(2)}:1 · Non-text AA (3:1) ${result(boundary, 3)} if the boundary identifies the control.`);
    },
    tokens() {
      const semantic = value('semantic-on');
      const local = value('local-on');
      fields.semantic.disabled = !semantic;
      fields.local.disabled = !local;
      const container = $('.cp-tokens');
      const button = $('.cp-token-button');
      apply('.cp-tokens', { '--orange-600': value('primitive'), '--color-action': semantic ? value('semantic') : null }, container);
      const color = local ? value('local') : shown(container, '--color-action');
      apply('.cp-token-button', { '--button-bg': local ? color : null, '--button-color': contrastingText(color) }, button);
      for (const [key, element, property, text, overridden] of [
        ['primitive', container, '--orange-600', 'Declared', false],
        ['semantic', container, '--color-action', semantic ? 'Semantic override' : 'Uses primitive', semantic],
        ['local', button, '--button-bg', local ? 'Component override' : 'Uses semantic', local],
      ]) {
        const indicator = $('[data-token="' + key + '"]');
        indicator.dataset.local = overridden;
        indicator.textContent = text + ' · ' + shown(element, property);
      }
    },
    pitfalls() {
      const example = $('.cp-pitfalls');
      example.dataset.invalid = value('invalid');
      example.dataset.cycle = value('cycle');
      apply('.cp-alias-comparison', { '--accent': value('alias') });
      config.push(`/* Comparison settings: data-invalid="${value('invalid')}" · data-cycle="${value('cycle')}" */\n\n`);
      const color = (selector, property = 'color') => hex(srgb(shown($(selector), property)));
      readout(`Unregistered text ${color('[data-pitfall="untyped"]')} · registered text ${color('[data-pitfall="typed"]')} · inherited alias ${color('.cp-old-alias', 'border-inline-start-color')} · local fallback ${color('.cp-local-alias', 'border-inline-start-color')} · cycle outline ${color('[data-pitfall="cycle"]', 'outline-color')}`);
    },
    system() {
      const app = $('.cp-app');
      const override = value('accent-on');
      const accent = override ? value('accent') : null;
      fields.accent.disabled = !override;
      app.dataset.theme = value('theme');
      figure.dataset.reduced = value('reduce');
      apply('.cp-system', {
        '--density': value('density'), '--space-unit': value('space') + 'px',
        '--app-radius': value('radius') + 'px', '--app-scale': Number(value('type')) / 100,
        '--app-component-space': value('padding') + 'px', '--cp-width': value('width') + 'px',
        '--cp-duration': value('duration') + 'ms',
      });
      set(app, '--accent', accent);
      set(app, '--on-accent', accent ? contrastingText(accent) : null);
      config.push(cssBlock('.cp-system .cp-app', resolvedTheme(app)));
      config.push(cssBlock('.cp-system .cp-record', { '--tcl-cp-progress': $('[data-goal]').value + '%' }));
      config.push(`/* On .cp-app, set data-theme="${value('theme')}". */\n\n`);
      if (value('reduce')) config.push('.cp-system .cp-record { transition-duration: 0ms; }\n\n');
      readout(`${label('theme')} · ${override ? 'Accent override ' + accent : 'Inherited theme accent ' + shown(app, '--accent')} · ${motion.matches || value('reduce') ? 'Reduced motion' : 'Motion ' + value('duration') + 'ms'}\n${showCard()}`);
    },
  };

  function activePreset(preset) {
    if (type === 'button' || type === 'system') {
      const settings = (type === 'button' ? buttons : configurations)[preset];
      return controls.every(control =>
        String(value(control.name)) === String(settings[control.name] ?? fallback(control)));
    }
    if (type === 'palette') return value('accent') === preset;
    return Number(value(type === 'density' ? 'density' : 'width')) === Number(preset);
  }

  function update() {
    config.length = 0;
    handlers[type]();
    presetButtons.forEach(button => button.setAttribute('aria-pressed', activePreset(button.dataset.preset)));
    all('[data-value]').forEach(output => { output.textContent = value(output.dataset.value); });
    // The configuration follows the published source so ordinary declarations
    // resolve in source order when the reader copies the combined example.
    source.textContent = config.length ? '\n\n/* Current configuration */\n' + config.join('').trimEnd() : '';
  }

  function setProgress(record, percentage) {
    record.dataset.progress = percentage;
    const description = record.matches('.cp-unregistered') ? 'Unregistered progress' : 'Registered progress';
    record.setAttribute('aria-label', description + ', ' + percentage + '%');
    record.querySelector('span').textContent = percentage + '%';
    set(record, record.matches('.cp-unregistered') ? '--cp-untyped-progress' : '--tcl-cp-progress', percentage + '%');
  }

  function resetPreview() {
    all('.cp-record').forEach(record => setProgress(record, '35'));
    const angle = $('.cp-angle');
    if (angle) {
      delete angle.dataset.angle;
      set(angle, '--tcl-cp-angle', null);
    }
    const goal = $('[data-goal]');
    if (goal) goal.value = goal.defaultValue;
  }

  if (form) {
    form.hidden = false;
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('input', event => {
      if (type === 'palette') {
        if (event.target === fields.accent) fields.hex.value = value('accent');
        if (event.target === fields.hex && /^#[\da-f]{6}$/i.test(value('hex'))) fields.accent.value = value('hex');
      }
      update();
    });
    form.addEventListener('reset', event => {
      event.preventDefault();
      controls.forEach(control => assign(control));
      resetPreview();
      update();
    });
    form.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-preset')) {
        const preset = button.dataset.preset;
        if (type === 'button' || type === 'system') {
          const settings = (type === 'button' ? buttons : configurations)[preset];
          controls.forEach(control => assign(control, settings[control.name]));
          if (type === 'system') resetPreview();
        } else if (type === 'palette') fields.accent.value = fields.hex.value = preset;
        else fields[type === 'container' ? 'width' : 'density'].value = Number(preset);
        update();
      }
      if (button.hasAttribute('data-reset-group')) {
        for (const control of controls.filter(control => button.closest('fieldset').contains(control))) assign(control);
        update();
      }
      if (button.hasAttribute('data-play')) {
        const target = value('progress');
        const next = $('.cp-record').dataset.progress === target && target !== '0' ? '0' : target;
        all('.cp-record').forEach(record => setProgress(record, next));
        update();
      }
      if (button.hasAttribute('data-angle')) {
        const angle = $('.cp-angle');
        angle.dataset.angle = angle.dataset.angle === '310deg' ? '20deg' : '310deg';
        set(angle, '--tcl-cp-angle', angle.dataset.angle);
        update();
      }
    });
  }

  if (type === 'density') {
    const search = $('[data-search]');
    const clear = $('[data-clear]');
    search.closest('label').hidden = clear.hidden = false;
    const records = all('[data-record]');
    function filter() {
      const query = search.value.trim().toLowerCase();
      records.forEach(record => { record.hidden = !record.textContent.toLowerCase().includes(query); });
      $('[data-count]').textContent = records.filter(record => !record.hidden).length + ' records';
      update();
    }
    search.addEventListener('input', filter);
    clear.addEventListener('click', () => { search.value = ''; filter(); search.focus(); });
  }

  if (type === 'states') {
    const field = $('.cp-validation');
    const email = field.querySelector('input');
    const validation = field.querySelector('[data-validation]');
    const switcher = $('[data-state-switch]');
    switcher.hidden = false;
    const expand = $('.cp-expand');
    expand.hidden = false;
    expand.addEventListener('click', () => {
      const active = expand.getAttribute('aria-expanded') !== 'true';
      expand.setAttribute('aria-expanded', active);
      $('#cp-extra-notes').hidden = !active;
      update();
    });
    const sampleAction = $('[data-state="disabled"]');
    const actionStatus = $('[data-action-status]');
    sampleAction.addEventListener('click', () => { actionStatus.textContent = 'Sample action activated.'; });
    switcher.addEventListener('change', () => {
      sampleAction.disabled = switcher.querySelector('input').checked;
      actionStatus.textContent = '';
      update();
    });
    function validate() {
      field.dataset.invalid = String(!email.validity.valid);
      validation.textContent = email.validity.valid ? 'Email format accepted.' : 'Enter a valid email address.';
      update();
    }
    email.addEventListener('invalid', validate);
    email.addEventListener('input', () => { if ('invalid' in field.dataset) validate(); });
    field.addEventListener('submit', event => { event.preventDefault(); validate(); });
    stage.addEventListener('change', update);
    stage.addEventListener('focusin', update);
    stage.addEventListener('focusout', () => requestAnimationFrame(update));
    $('[data-state="disclosure"]').addEventListener('toggle', update);
    all('.cp-state-nav a').forEach(link => link.addEventListener('click', event => {
      event.preventDefault();
      $('[aria-current="page"]').removeAttribute('aria-current');
      link.setAttribute('aria-current', 'page');
      update();
    }));
  }

  if (type === 'system') {
    const goal = $('[data-goal]');
    goal.closest('label').hidden = false;
    goal.addEventListener('input', event => {
      setProgress($('.cp-record'), event.target.value);
      update();
    });
  }
  if (type === 'container') {
    const handle = $('[data-drag]');
    const preview = $('.cp-container');
    handle.hidden = false;
    let startX;
    let startWidth;
    handle.addEventListener('pointerdown', event => {
      startX = event.clientX;
      startWidth = preview.getBoundingClientRect().width;
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener('pointermove', event => {
      if (!handle.hasPointerCapture(event.pointerId)) return;
      fields.width.value = Math.round(startWidth + event.clientX - startX);
      update();
    });
  }
  if (type === 'container' || type === 'system') {
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(stage);
    else window.addEventListener('resize', update);
  }
  if (type === 'typed' || type === 'system') motion.addEventListener?.('change', update);
  update();
}

document.querySelectorAll('[data-cp]').forEach(start);
