import { InputState } from '../types/game';
import { EventEmitter } from '../utils/eventEmitter';

export class InputManager extends EventEmitter {
  private inputState: InputState = {
    left: false,
    right: false,
    forward: false,
    backward: false,
    space: false
  };

  private keysPressed = new Set<string>();

  constructor() {
    super();
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    window.addEventListener('keyup', this.handleKeyUp.bind(this));
    window.addEventListener('blur', this.handleWindowBlur.bind(this));
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (this.keysPressed.has(event.code)) return;
    
    this.keysPressed.add(event.code);
    
    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.inputState.left = true;
        event.preventDefault();
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.inputState.right = true;
        event.preventDefault();
        break;
      case 'ArrowUp':
      case 'KeyW':
        this.inputState.forward = true;
        event.preventDefault();
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.inputState.backward = true;
        event.preventDefault();
        break;
      case 'Space':
        this.inputState.space = true;
        this.emit('spacePressed');
        event.preventDefault();
        break;
      case 'KeyP':
        this.emit('pausePressed');
        event.preventDefault();
        break;
      case 'KeyR':
        this.emit('resetPressed');
        event.preventDefault();
        break;
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    this.keysPressed.delete(event.code);
    
    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.inputState.left = false;
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.inputState.right = false;
        break;
      case 'ArrowUp':
      case 'KeyW':
        this.inputState.forward = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        this.inputState.backward = false;
        break;
      case 'Space':
        this.inputState.space = false;
        break;
    }
  }

  private handleWindowBlur(): void {
    this.inputState.left = false;
    this.inputState.right = false;
    this.inputState.forward = false;
    this.inputState.backward = false;
    this.inputState.space = false;
    this.keysPressed.clear();
    this.emit('windowBlur');
  }

  getInputState(): InputState {
    return { ...this.inputState };
  }

  destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown.bind(this));
    window.removeEventListener('keyup', this.handleKeyUp.bind(this));
    window.removeEventListener('blur', this.handleWindowBlur.bind(this));
    this.removeAllListeners();
  }
}