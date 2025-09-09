import * as THREE from 'three';

export class TestRenderer {
  static createMockRenderer(): THREE.WebGLRenderer {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!context) {
      throw new Error('WebGL not supported in test environment');
    }

    return new THREE.WebGLRenderer({ canvas });
  }

  static createMockContainer(): HTMLElement {
    const container = document.createElement('div');
    container.id = 'test-game-container';
    container.style.width = '800px';
    container.style.height = '600px';
    document.body.appendChild(container);
    return container;
  }

  static cleanup(): void {
    const container = document.getElementById('test-game-container');
    if (container) {
      document.body.removeChild(container);
    }
  }
}

export class MockEventTarget extends EventTarget {
  private listeners: Record<string, Array<(event: Event) => void>> = {};

  addEventListener(type: string, listener: (event: Event) => void): void {
    if (!this.listeners[type]) {
      this.listeners[type] = [];
    }
    this.listeners[type].push(listener);
    super.addEventListener(type, listener);
  }

  removeEventListener(type: string, listener: (event: Event) => void): void {
    if (this.listeners[type]) {
      const index = this.listeners[type].indexOf(listener);
      if (index > -1) {
        this.listeners[type].splice(index, 1);
      }
    }
    super.removeEventListener(type, listener);
  }

  dispatchEvent(event: Event): boolean {
    return super.dispatchEvent(event);
  }

  getListeners(type: string): Array<(event: Event) => void> {
    return this.listeners[type] || [];
  }
}

export function createMockKeyboardEvent(type: string, code: string): KeyboardEvent {
  return new KeyboardEvent(type, {
    code,
    key: code,
    bubbles: true,
    cancelable: true,
  });
}

export function waitForNextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

export function createMockGameState() {
  return {
    score: 0,
    level: 1,
    lives: 3,
    isRunning: false,
    isPaused: false,
    gameOver: false,
  };
}

export function setupDOM(): void {
  document.body.innerHTML = `
    <div id="app">
      <div id="game-container"></div>
      <div id="ui-overlay">
        <div id="score">Score: <span id="score-value">0</span></div>
        <div id="lives">Lives: <span id="lives-value">3</span></div>
        <div id="level">Level: <span id="level-value">1</span></div>
        <div id="controls">
          <button id="start-btn">Start Game</button>
          <button id="pause-btn" style="display: none;">Pause</button>
          <button id="reset-btn">Reset</button>
        </div>
      </div>
      <div id="game-over" class="modal" style="display: none;">
        <div class="modal-content">
          <h2>Game Over</h2>
          <p>Final Score: <span id="final-score">0</span></p>
          <button id="restart-btn">Play Again</button>
        </div>
      </div>
    </div>
  `;
}

export function teardownDOM(): void {
  document.body.innerHTML = '';
}