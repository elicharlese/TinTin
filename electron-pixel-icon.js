// Electron-specific PixelIcon component
// Since Electron renders HTML, we can use the web implementation
// But this file provides a native bridge if needed

const { ipcRenderer } = require('electron');

// For native Electron features, we can extend the web component
class ElectronPixelIcon extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
    this.setupEventListeners();
  }

  render() {
    const src = this.getAttribute('src') || '';
    const state = this.getAttribute('state') || 'idle';
    const size = this.getAttribute('size') || '24';
    const alt = this.getAttribute('alt') || 'pixel icon';

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-block;
        }
        img {
          width: ${size}px;
          height: ${size}px;
          image-rendering: pixelated;
          image-rendering: -moz-crisp-edges;
          image-rendering: crisp-edges;
          cursor: pointer;
        }
        @keyframes pixel-bounce {
          0%, 100% { transform: translateY(0); }
          25% { transform: translateY(-2px); }
          50% { transform: translateY(0); }
          75% { transform: translateY(-1px); }
        }
        .idle { animation: pixel-bounce 800ms steps(4, end) infinite; }
        .hover { animation: pixel-bounce 400ms steps(2, end) infinite; }
        .active { animation: pixel-bounce 200ms steps(3, end); }
      </style>
      <img src="${src}" alt="${alt}" class="${state}" />
    `;
  }

  setupEventListeners() {
    const img = this.shadowRoot.querySelector('img');

    img.addEventListener('mouseenter', () => {
      if (!this.hasAttribute('reduce-motion')) {
        img.className = 'hover';
      }
    });

    img.addEventListener('mouseleave', () => {
      if (!this.hasAttribute('reduce-motion')) {
        img.className = 'idle';
      }
    });

    img.addEventListener('mousedown', () => {
      if (!this.hasAttribute('reduce-motion')) {
        img.className = 'active';
      }
    });

    img.addEventListener('mouseup', () => {
      if (!this.hasAttribute('reduce-motion')) {
        img.className = 'idle';
      }
    });
  }

  static get observedAttributes() {
    return ['src', 'state', 'size', 'alt'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this.render();
    }
  }
}

// Register the custom element
if (!customElements.get('electron-pixel-icon')) {
  customElements.define('electron-pixel-icon', ElectronPixelIcon);
}

module.exports = ElectronPixelIcon;