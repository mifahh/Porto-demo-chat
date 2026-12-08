// sakuga-button — a sakuga-vfx control built on the shared core (sakuga-core.js must load first).
// A real <button> lives inside the shadow root; effects (burst, ticks, sfx) are drawn on the
// shared effects canvas at press time. The control stays usable (focus, keys, click) with all
// effects switched off.
(() => {
  "use strict";
  const fx = window.SakugaFX;
  if (!fx) {
    console.error(
      "sakuga-button: sakuga-core.js must be loaded before sakuga-button.js",
    );
    return;
  }
  const { Base, define, at, squashy, burst, ticks, sfx, hollow, esc } = fx;

  class SakugaButton extends Base {
    static delegates = true; // focus lands on the inner button

    static css = `
      :host { display: inline-block; }
      button {
        width: 100%; height: 44px; border: var(--sk-bw) solid var(--sk-ink);
        border-radius: var(--sk-r); background: var(--sk-card); color: var(--sk-ink);
        box-shadow: var(--sk-btn-sh); cursor: pointer;
        font: 500 15px/1 inherit; letter-spacing: 0.2px;
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        text-transform: none;
      }
      button:focus-visible { outline: 2.5px solid var(--sk-acc); outline-offset: 3px; }
      button:active { box-shadow: var(--sk-sh); }
      button[aria-pressed="true"] { background: var(--sk-pri); color: var(--sk-pri-ink); box-shadow: var(--sk-alt-sh); }
      .icon { width: 18px; height: 18px; fill: var(--sk-ink); stroke: var(--sk-ink); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
      .label { font: inherit; }
    `;

    render() {
      const label = this.getAttribute("label") || "";
      const icon = this.getAttribute("icon") || "";
      return `
        <button type="button" class="btn" aria-pressed="false">
          ${icon ? `<svg class="icon" viewBox="0 0 24 24">${icon}</svg>` : ""}
          <span class="label">${esc(label)}</span>
        </button>`;
    }

    get disabled() {
      return this._disabled === true;
    }
    set disabled(v) {
      this._disabled = v === true;
      if (this._el) this._el.disabled = this._disabled;
    }

    setup() {
      const b = this.$("button");
      this._el = b;
      this.press = squashy(b, { low: 0.86, wide: 0.35 });
      if (this._disabled) b.disabled = true;
      this.back = this.backLayer(); // canvas behind the button for the impact

      const fire = () => {
        if (this._disabled) return;
        const c = at(b);
        burst(c.x, c.y, { r: 34, spikes: 11, life: 0.34, layer: this.back });
        ticks(c.x, c.y, {
          n: 6,
          r: 24,
          len: 13,
          dir: -Math.PI / 2,
          fan: 0.5,
          life: 0.45,
        });
        sfx("kachi", c.x, c.y - 26, { size: 48, ...hollow() });
        this.emit("sakuga-click");
      };

      b.addEventListener("click", fire);
      // native click bubbles out of the shadow root, so @click in Vue works too
    }

    frame(dt) {
      this.press.step(dt);
    }
  }

  define("sakuga-button", SakugaButton);
})();
