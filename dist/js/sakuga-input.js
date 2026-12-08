// sakuga-input — a sakuga-vfx text input built on the shared core.
// A real <input> lives inside the shadow root so keys, focus and form association all work.
// Pressed state is drawn with a squash spring; the input keeps its native behaviour.
(() => {
  'use strict';
  const fx = window.SakugaFX;
  if (!fx) {
    console.error('sakuga-input: sakuga-core.js must be loaded before sakuga-input.js');
    return;
  }
  const { Base, define, at, squashy, puff, sfx, hollow, esc, Spring } = fx;

  class SakugaInput extends Base {
    static delegates = true;
    static formAssociated = true;

    static css = `
      :host { display: block; width: 100%; }
      .input-wrap { width: 100%; }
      .input-wrap--with-icon {
        display: flex; align-items: center; gap: 8px;
      }
      .input-icon {
        width: 18px; height: 18px; fill: var(--sk-dim); flex-shrink: 0;
      }
      .input-wrap--with-icon .inp { flex: 1; min-width: 0; width: auto; padding-left: 0; }
      input {
        width: 100%; height: 44px; border: var(--sk-bw) solid var(--sk-dim);
        border-radius: var(--sk-r); background: var(--sk-card); color: var(--sk-ink);
        padding: 0 14px; font: 400 15px/1.4 inherit; outline: none;
      }
      input::placeholder { color: var(--sk-dim); opacity: 0.7; }
      input:focus { border-color: var(--sk-pri); box-shadow: 0 0 0 4px var(--sk-soft); }
      input:disabled { opacity: 0.5; cursor: not-allowed; }
    `;

    constructor() {
      super();
      this._value = '';
    }

    render() {
      const placeholder = this.getAttribute('placeholder') || '';
      const type = this.getAttribute('type') || 'text';
      const icon = this.getAttribute('icon') || '';
      const hasIcon = !!icon;
      return `
        <div class="input-wrap${hasIcon ? ' input-wrap--with-icon' : ''}">
          ${icon ? `<svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="var(--sk-dim)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>` : ''}
          <input type="${type}" class="inp" placeholder="${esc(placeholder)}">
        </div>`;
    }

    setup() {
      const input = this.$('input');
      this._el = input;
      if (this._value) input.value = this._value;

      this.press = squashy(input, { low: 0.92, wide: 0.15 });

      input.addEventListener('input', (event) => {
        event.stopPropagation();
        this._value = input.value;
        this.internals?.setFormValue(this._value);
        this.emit('input', this._value);
        this.emit('update:modelValue', this._value);
      });
      input.addEventListener('focus', () => {
        const c = at(input);
        puff(c.x, c.y + c.h / 2, { size: 6, n: 3, life: 0.35 });
      });
    }

    get value() { return this._value; }
    set value(v) {
      this._value = v == null ? '' : String(v);
      if (this._el) this._el.value = this._value;
      this.internals?.setFormValue(this._value);
    }
    // v-model support on custom elements
    get modelValue() { return this._value; }
    set modelValue(v) { this.value = v; }

    frame(dt) {
      if (this.press) this.press.step(dt);
    }
  }

  define('sakuga-input', SakugaInput);
})();
