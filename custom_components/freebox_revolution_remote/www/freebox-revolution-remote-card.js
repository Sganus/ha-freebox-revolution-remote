class FreeboxRevolutionRemoteCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("freebox-revolution-remote-card-editor");
  }

  static getStubConfig() {
    return {
      haptic: true,
    };
  }

  setConfig(config) {
    this.config = {
      haptic: true,
      ...config,
    };
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this._render();
    }
  }

  set hass(hass) {
    this._hass = hass;
  }

  _triggerHaptic() {
    if (this.config.haptic === false) return;
    this.dispatchEvent(
      new CustomEvent("haptic", {
        detail: "light",
        bubbles: true,
        composed: true,
      })
    );
  }

  _sendKey(key, long = false) {
    if (!this._hass) return;
    this._triggerHaptic();
    const data = { key };
    if (long) data.long = true;
    if (this.config.host) data.host = this.config.host;
    if (this.config.code) data.code = String(this.config.code);
    this._hass.callService("freebox_revolution_remote", "send_key", data);
  }

  _bindButton(el, key, repeatMs = 0) {
    let holdTimer = null;
    let repeatTimer = null;
    let interval = null;
    let startX = 0;
    let startY = 0;
    let moved = false;
    let triggered = false;

    const clear = () => {
      clearTimeout(holdTimer);
      clearTimeout(repeatTimer);
      clearInterval(interval);
      holdTimer = null;
      repeatTimer = null;
      interval = null;
    };

    el.addEventListener("pointerdown", (e) => {
      startX = e.clientX;
      startY = e.clientY;
      moved = false;
      triggered = false;

      if (repeatMs > 0) {
        holdTimer = setTimeout(() => {
          if (moved) return;
          triggered = true;
          this._sendKey(key, false);
          repeatTimer = setTimeout(() => {
            interval = setInterval(() => this._sendKey(key, false), repeatMs);
          }, 300);
        }, 120);
      }
    });

    el.addEventListener("pointermove", (e) => {
      if (moved) return;
      if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) {
        moved = true;
        clear();
      }
    });

    el.addEventListener("pointerup", () => {
      clear();
      if (!moved && !triggered) {
        this._sendKey(key, false);
      }
    });

    ["pointerleave", "pointercancel"].forEach((evt) =>
      el.addEventListener(evt, () => {
        moved = true;
        clear();
      })
    );
  }

  _render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; user-select: none; -webkit-user-select: none; }
        .remote {
          background: linear-gradient(180deg, #8b7e6d 0%, #7d7162 calc(100% - 115px), #d4d6d8 calc(100% - 115px), #b8bcc0 100%);
          border-radius: 22px;
          padding: 16px 14px 120px 14px;
          border: 1px solid #63584b;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-family: var(--primary-font-family, Roboto, sans-serif);
          touch-action: pan-y;
        }
        .grid-3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }
        button {
          background: rgba(114, 102, 88, 0.75);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 4px;
          color: #ffffff;
          font-size: 16px;
          font-weight: 500;
          min-height: 48px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          touch-action: pan-y;
          transition: filter 0.1s ease, transform 0.08s ease;
        }
        button:active { filter: brightness(0.88); }
        .empty { visibility: hidden; pointer-events: none; }
        .num { min-height: 68px; font-size: 1.3em; }
        .relief {
          background: linear-gradient(145deg, rgba(132, 118, 102, 0.95), rgba(96, 85, 73, 0.95));
          border-top: 1px solid rgba(255, 255, 255, 0.35);
          border-left: 1px solid rgba(255, 255, 255, 0.25);
          border-right: 1px solid rgba(0, 0, 0, 0.35);
          border-bottom: 2px solid rgba(0, 0, 0, 0.45);
          box-shadow: 0 5px 10px rgba(0, 0, 0, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.2);
          transform: translateY(-1px);
        }
        .red { background: #d32f2f; border-color: #b71c1c; }
        .blue { background: #1976d2; border-color: #0d47a1; }
        .green { background: #388e3c; border-color: #1b5e20; }
        .yellow { background: #eab308; border-color: #ca8a04; }

        /* Croix directionnelle unifiée */
        .dpad-up {
          background: linear-gradient(180deg, rgba(138, 124, 108, 0.98), rgba(124, 111, 96, 0.98));
          border-top: 1px solid rgba(255, 255, 255, 0.4);
          border-left: 1px solid rgba(255, 255, 255, 0.3);
          border-right: 1px solid rgba(0, 0, 0, 0.38);
          border-bottom: none;
          border-radius: 4px 4px 0 0;
          transform: translateY(8px);
          z-index: 1;
        }
        .dpad-left {
          background: linear-gradient(180deg, rgba(130, 116, 100, 0.98), rgba(114, 102, 88, 0.98));
          border-top: 1px solid rgba(255, 255, 255, 0.35);
          border-left: 1px solid rgba(255, 255, 255, 0.38);
          border-right: none;
          border-bottom: 2px solid rgba(0, 0, 0, 0.45);
          border-radius: 4px 0 0 4px;
          box-shadow: -2px 5px 8px rgba(0, 0, 0, 0.35);
          transform: translateX(8px);
          z-index: 1;
        }
        .dpad-ok {
          min-height: 76px;
          background: linear-gradient(180deg, rgba(124, 111, 96, 0.98), rgba(114, 102, 88, 0.98));
          border: none;
          border-radius: 0;
          font-size: 20px;
          font-weight: 600;
          letter-spacing: 1px;
          z-index: 2;
        }
        .dpad-right {
          background: linear-gradient(180deg, rgba(130, 116, 100, 0.98), rgba(114, 102, 88, 0.98));
          border-top: 1px solid rgba(255, 255, 255, 0.32);
          border-left: none;
          border-right: 1px solid rgba(0, 0, 0, 0.4);
          border-bottom: 2px solid rgba(0, 0, 0, 0.45);
          border-radius: 0 4px 4px 0;
          box-shadow: 3px 5px 8px rgba(0, 0, 0, 0.4);
          transform: translateX(-8px);
          z-index: 1;
        }
        .dpad-down {
          background: linear-gradient(180deg, rgba(114, 102, 88, 0.98), rgba(96, 85, 73, 0.98));
          border-top: none;
          border-left: 1px solid rgba(255, 255, 255, 0.25);
          border-right: 1px solid rgba(0, 0, 0, 0.38);
          border-bottom: 2px solid rgba(0, 0, 0, 0.48);
          border-radius: 0 0 4px 4px;
          box-shadow: 0 5px 10px rgba(0, 0, 0, 0.45);
          transform: translateY(-8px);
          z-index: 1;
        }

        /* Touche Free */
        .free-btn { height: 56px; width: 100%; padding: 6px 12px; }

        /* Bascules VOL / PROG & colonne centrale */
        .col-stack { display: flex; flex-direction: column; }
        .col-gap { gap: 8px; }
        .rocker-top {
          min-height: 100px;
          flex-direction: column;
          justify-content: space-between;
          padding: 18px 4px 0 4px;
          background: linear-gradient(180deg, rgba(132, 118, 102, 0.95), rgba(114, 102, 88, 0.95));
          border-top: 1px solid rgba(255, 255, 255, 0.35);
          border-left: 1px solid rgba(255, 255, 255, 0.25);
          border-right: 1px solid rgba(0, 0, 0, 0.35);
          border-bottom: none;
          border-radius: 4px 4px 0 0;
          touch-action: pan-y;
          overflow: visible;
        }
        .rocker-label {
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 1px;
          transform: translateY(8px);
          z-index: 2;
        }
        .rocker-bottom {
          min-height: 100px;
          background: linear-gradient(180deg, rgba(114, 102, 88, 0.95), rgba(96, 85, 73, 0.95));
          border-top: none;
          border-left: 1px solid rgba(255, 255, 255, 0.25);
          border-right: 1px solid rgba(0, 0, 0, 0.35);
          border-bottom: 2px solid rgba(0, 0, 0, 0.45);
          border-radius: 0 0 4px 4px;
          box-shadow: 0 5px 10px rgba(0, 0, 0, 0.45);
          touch-action: pan-y;
        }
        .mid-btn { min-height: 96px; }
        svg.ico { width: 28px; height: 28px; fill: currentColor; }
        svg.ico-lg { width: 34px; height: 34px; fill: currentColor; }
      </style>

      <div class="remote">
        <!-- 1. AV / Power -->
        <div class="grid-3">
          <button data-key="tv">AV</button>
          <button class="empty"></button>
          <button class="relief" data-key="power" aria-label="Power">
            <svg class="ico" viewBox="0 0 24 24"><path d="M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13V3Z"/></svg>
          </button>
        </div>

        <!-- 2. Pavé numérique -->
        <div class="grid-3">
          <button class="num" data-key="1">1</button>
          <button class="num" data-key="2">2</button>
          <button class="num" data-key="3">3</button>
          <button class="num" data-key="4">4</button>
          <button class="num relief" data-key="5">5</button>
          <button class="num" data-key="6">6</button>
          <button class="num" data-key="7">7</button>
          <button class="num" data-key="8">8</button>
          <button class="num" data-key="9">9</button>
          <button class="num empty"></button>
          <button class="num" data-key="0">0</button>
          <button class="num empty"></button>
        </div>

        <!-- 3. Croix directionnelle + couleurs -->
        <div class="grid-3">
          <button class="red" data-key="red" aria-label="Retour">
            <svg class="ico" viewBox="0 0 24 24"><path d="M20,13.5C20,17.09 17.09,20 13.5,20H6V18H13.5C16,18 18,16 18,13.5C18,11 16,9 13.5,9H7.83L10.91,12.09L9.5,13.5L4,8L9.5,2.5L10.92,3.91L7.83,7H13.5C17.09,7 20,9.91 20,13.5Z"/></svg>
          </button>
          <button class="dpad-up" data-key="up" aria-label="Haut">
            <svg class="ico-lg" viewBox="0 0 24 24"><path d="M7,15L12,10L17,15H7Z"/></svg>
          </button>
          <button class="blue" data-key="blue" aria-label="Recherche">
            <svg class="ico" viewBox="0 0 24 24"><path d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z"/></svg>
          </button>
          <button class="dpad-left" data-key="left" aria-label="Gauche">
            <svg class="ico-lg" viewBox="0 0 24 24"><path d="M14,7L9,12L14,17V7Z"/></svg>
          </button>
          <button class="dpad-ok" data-key="ok">OK</button>
          <button class="dpad-right" data-key="right" aria-label="Droite">
            <svg class="ico-lg" viewBox="0 0 24 24"><path d="M10,17L15,12L10,7V17Z"/></svg>
          </button>
          <button class="green" data-key="green" aria-label="Menu">
            <svg class="ico" viewBox="0 0 24 24"><path d="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z"/></svg>
          </button>
          <button class="dpad-down" data-key="down" aria-label="Bas">
            <svg class="ico-lg" viewBox="0 0 24 24"><path d="M7,10L12,15L17,10H7Z"/></svg>
          </button>
          <button class="yellow" data-key="yellow" aria-label="Info">
            <svg class="ico" viewBox="0 0 24 24"><path d="M13.5,4A1.5,1.5 0 0,0 12,5.5A1.5,1.5 0 0,0 13.5,7A1.5,1.5 0 0,0 15,5.5A1.5,1.5 0 0,0 13.5,4M13.14,8.77C11.95,8.87 8.7,11.46 8.7,11.46C8.5,11.61 8.56,11.6 8.72,11.88C8.88,12.15 8.86,12.17 9.05,12.04C9.25,11.91 9.58,11.7 10.13,11.36C12.25,10 10.47,13.14 9.56,18.43C9.2,21.05 11.56,19.7 12.17,19.3C12.77,18.91 14.38,17.8 14.54,17.69C14.76,17.54 14.6,17.42 14.43,17.17C14.31,17 14.19,17.12 14.19,17.12C13.54,17.55 12.35,18.45 12.19,17.88C12,17.31 13.22,13.4 13.89,10.71C14,10.07 14.3,8.67 13.14,8.77Z"/></svg>
          </button>
        </div>

        <!-- 4. Touche Free -->
        <button class="free-btn" data-key="home" aria-label="Free">
          <svg style="height: 40px; width: auto;" viewBox="0 0 1000 400">
            <g fill="#E31E24">
              <path d="M 332.8 34.4 C 332.8 49.6 320.2 61.2 303.6 61.2 C 292.1 61.2 281.4 55.6 266.2 55.6 C 239.4 55.6 218.8 75.8 197.4 119.2 L 190.2 133.8 L 243.4 133.8 L 234.6 154.2 L 180.2 154.2 L 73.4 371.4 C 66.2 385.8 54.6 391.2 34.2 393.8 L 12.6 396.4 L 121.8 154.2 L 54.6 154.2 L 63.4 133.8 L 131.2 133.8 L 141.4 111.6 C 174.6 39.4 226.4 12.2 293.6 12.2 C 318.2 12.2 332.8 20.6 332.8 34.4 Z"/>
              <path d="M 510.6 146.2 C 510.6 165.4 495.4 179.8 477.2 179.8 C 464.8 179.8 456.4 173.2 446.2 173.2 C 424.6 173.2 396.8 198.4 373.4 246.2 L 342.6 308.8 C 337.2 319.8 326.8 324.4 307.6 324.4 L 274.2 324.4 L 341.8 186.8 C 344.2 181.8 345.4 177.6 345.4 174.2 C 345.4 168.4 339.8 166.2 326.2 166.2 L 294.6 166.2 L 302.8 148.6 C 339.2 145.4 378.4 135.8 411.2 121.4 L 385.4 176.2 C 414.2 141.8 446.8 121.4 480.2 121.4 C 499.4 121.4 510.6 131.2 510.6 146.2 Z"/>
              <path fill-rule="evenodd" d="M 731.4 185.6 C 731.4 218.2 691.2 241.8 611.6 241.8 L 543.8 241.8 C 542.6 248.4 542.2 254.2 542.2 259.4 C 542.2 287.6 562.4 303.2 597.8 303.2 C 632.6 303.2 664.4 291.4 696.2 271.2 L 705.4 287.6 C 671.2 314.8 631.4 331.6 581.6 331.6 C 516.8 331.6 474.2 296.4 474.2 243.8 C 474.2 174.6 539.4 121.4 636.8 121.4 C 697.6 121.4 731.4 146.8 731.4 185.6 Z M 550.2 221.4 L 606.8 221.4 C 652.4 221.4 673.2 206.8 673.2 183.4 C 673.2 162.8 655.6 149.2 628.4 149.2 C 588.2 149.2 561.4 176.8 550.2 221.4 Z"/>
              <path fill-rule="evenodd" d="M 987.4 185.6 C 987.4 218.2 947.2 241.8 867.6 241.8 L 799.8 241.8 C 798.6 248.4 798.2 254.2 798.2 259.4 C 798.2 287.6 818.4 303.2 853.8 303.2 C 888.6 303.2 920.4 291.4 952.2 271.2 L 961.4 287.6 C 927.2 314.8 887.4 331.6 837.6 331.6 C 772.8 331.6 730.2 296.4 730.2 243.8 C 730.2 174.6 795.4 121.4 892.8 121.4 C 953.6 121.4 987.4 146.8 987.4 185.6 Z M 806.2 221.4 L 862.8 221.4 C 908.4 221.4 929.2 206.8 929.2 183.4 C 929.2 162.8 911.6 149.2 884.4 149.2 C 844.2 149.2 817.4 176.8 806.2 221.4 Z"/>
            </g>
          </svg>
        </button>

        <!-- 5. VOL / Muet-Rec / PROG -->
        <div class="grid-3">
          <div class="col-stack">
            <button class="rocker-top" data-key="vol_inc" data-repeat="50" aria-label="Volume +">
              <svg class="ico-lg" viewBox="0 0 24 24"><path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z"/></svg>
              <span class="rocker-label">VOL</span>
            </button>
            <button class="rocker-bottom" data-key="vol_dec" data-repeat="50" aria-label="Volume -">
              <svg class="ico-lg" viewBox="0 0 24 24"><path d="M19,13H5V11H19V13Z"/></svg>
            </button>
          </div>

          <div class="col-stack col-gap">
            <button class="mid-btn" data-key="mute" aria-label="Muet">
              <svg class="ico" viewBox="0 0 24 24"><path d="M12,4L9.91,6.09L12,8.18M4.27,3L3,4.27L7.73,9H3V15H7L12,20V13.27L16.25,17.53C15.58,18.04 14.83,18.46 14,18.7V20.77C15.38,20.45 16.63,19.82 17.68,18.96L19.73,21L21,19.73L12,10.73M19,12C19,12.94 18.8,13.82 18.46,14.64L19.97,16.15C20.62,14.91 21,13.5 21,12C21,7.72 18,4.14 14,3.23V5.29C16.89,6.15 19,8.83 19,12M16.5,12C16.5,10.23 15.5,8.71 14,7.97V10.18L16.45,12.63C16.5,12.43 16.5,12.21 16.5,12Z"/></svg>
            </button>
            <button class="mid-btn" data-key="rec" aria-label="Enregistrer" style="color: #e53935;">
              <svg class="ico" viewBox="0 0 24 24"><path d="M19,12C19,15.86 15.86,19 12,19C8.14,19 5,15.86 5,12C5,8.14 8.14,5 12,5C15.86,5 19,8.14 19,12Z"/></svg>
            </button>
          </div>

          <div class="col-stack">
            <button class="rocker-top" data-key="prgm_inc" data-repeat="250" aria-label="Programme +">
              <svg class="ico-lg" viewBox="0 0 24 24"><path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z"/></svg>
              <span class="rocker-label">PROG</span>
            </button>
            <button class="rocker-bottom" data-key="prgm_dec" data-repeat="250" aria-label="Programme -">
              <svg class="ico-lg" viewBox="0 0 24 24"><path d="M19,13H5V11H19V13Z"/></svg>
            </button>
          </div>
        </div>

        <!-- 6. Lecture -->
        <div class="grid-3">
          <button data-key="bwd" aria-label="Recul">
            <svg class="ico" viewBox="0 0 24 24"><path d="M11.5,12L20,18V6M11,18V6L2.5,12L11,18Z"/></svg>
          </button>
          <button data-key="play" aria-label="Lecture / Pause">
            <svg class="ico" viewBox="0 0 24 24"><path d="M3,5V19L11,12M13,19H16V5H13M18,5V19H21V5"/></svg>
          </button>
          <button data-key="fwd" aria-label="Avance">
            <svg class="ico" viewBox="0 0 24 24"><path d="M13,6V18L21.5,12M4,18L12.5,12L4,6V18Z"/></svg>
          </button>
        </div>
      </div>
    `;

    this.shadowRoot.querySelectorAll("button[data-key]").forEach((btn) => {
      const key = btn.getAttribute("data-key");
      const repeat = parseInt(btn.getAttribute("data-repeat") || "0", 10);
      this._bindButton(btn, key, repeat);
    });
  }

  getCardSize() {
    return 8;
  }
}

class FreeboxRevolutionRemoteCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._defaultsLoaded = false;
  }

  setConfig(config) {
    this._config = {
      haptic: true,
      ...config,
    };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._defaultsLoaded && hass) {
      this._defaultsLoaded = true;
      this._loadDefaults();
    }
    const form = this.shadowRoot?.getElementById("player-form");
    if (form) {
      form.hass = hass;
    }
  }

  async _loadDefaults() {
    if (this._config.host && this._config.code) return;
    try {
      const res = await this._hass.callWS({
        type: "freebox_revolution_remote/get_defaults",
      });
      let updated = false;
      const nextConfig = { ...this._config };
      if (!nextConfig.host && res.host) {
        nextConfig.host = res.host;
        updated = true;
      }
      if (!nextConfig.code && res.code) {
        nextConfig.code = res.code;
        updated = true;
      }
      if (updated) {
        this._config = nextConfig;
        this._emitConfigChanged(this._config);
        this._render();
      }
    } catch (_err) {
      // Silencieux si le backend n'a pas encore été redémarré
    }
  }

  _emitConfigChanged(newConfig) {
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: newConfig },
        bubbles: true,
        composed: true,
      })
    );
  }

  _render() {
    if (!this.shadowRoot) return;

    if (!this.shadowRoot.firstChild) {
      this.shadowRoot.innerHTML = `
        <style>
          .editor {
            display: flex;
            flex-direction: column;
            gap: 16px;
            padding: 8px 0;
          }
          .row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
          }
          .row-label {
            display: flex;
            flex-direction: column;
          }
          .title {
            font-weight: 500;
            color: var(--primary-text-color);
          }
          .subtitle {
            font-size: 12px;
            color: var(--secondary-text-color);
          }
        </style>
        <div class="editor">
          <div class="row">
            <div class="row-label">
              <span class="title">Retour haptique (vibration)</span>
              <span class="subtitle">Fait vibrer le téléphone à chaque appui sur une touche</span>
            </div>
            <ha-switch id="haptic-toggle"></ha-switch>
          </div>

          <ha-form id="player-form"></ha-form>
        </div>
      `;

      const hapticToggle = this.shadowRoot.getElementById("haptic-toggle");
      hapticToggle.addEventListener("change", (e) => {
        this._config = { ...this._config, haptic: e.target.checked };
        this._emitConfigChanged(this._config);
      });

      const form = this.shadowRoot.getElementById("player-form");
      form.schema = [
        { name: "host", selector: { text: {} } },
        { name: "code", selector: { text: {} } },
      ];
      form.computeLabel = (schema) => {
        if (schema.name === "host") return "Adresse IP ou hôte du Player";
        if (schema.name === "code") return "Code télécommande réseau";
        return schema.name;
      };
      form.computeHelper = (schema) => {
        if (schema.name === "host")
          return "Pré-rempli depuis l'intégration (modifier pour un 2e Player)";
        if (schema.name === "code")
          return "Code à 8 chiffres du Freebox Player";
        return "";
      };
      form.addEventListener("value-changed", (e) => {
        const val = e.detail.value || {};
        const next = { ...this._config };
        if (val.host && val.host.trim()) next.host = val.host.trim();
        else delete next.host;
        if (val.code && String(val.code).trim())
          next.code = String(val.code).trim();
        else delete next.code;
        this._config = next;
        this._emitConfigChanged(this._config);
      });
    }

    const hapticToggle = this.shadowRoot.getElementById("haptic-toggle");
    hapticToggle.checked = this._config.haptic !== false;

    const form = this.shadowRoot.getElementById("player-form");
    if (form) {
      form.hass = this._hass;
      form.data = {
        host: this._config.host || "",
        code: this._config.code || "",
      };
    }
  }
}

customElements.define("freebox-revolution-remote-card", FreeboxRevolutionRemoteCard);
customElements.define("freebox-revolution-remote-card-editor", FreeboxRevolutionRemoteCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "freebox-revolution-remote-card",
  name: "Télécommande Freebox Player Révolution",
  description: "Télécommande réaliste pour Freebox Player Révolution",
  preview: true,
});
