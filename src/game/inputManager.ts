import { InputState } from '../types/game';
import { EventEmitter } from '../utils/eventEmitter';

export class InputManager extends EventEmitter {
  private inputState: InputState = {
    left: false,
    right: false,
    forward: false,
    backward: false,
    space: false,
    cameraLeft: false,
    cameraRight: false
  };

  private keysPressed = new Set<string>();
  private mouseMovement = { x: 0, y: 0 };
  private isMouseDragging = false;

  constructor() {
    super();
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    window.addEventListener('keyup', this.handleKeyUp.bind(this));
    window.addEventListener('blur', this.handleWindowBlur.bind(this));
    window.addEventListener('mousedown', this.handleMouseDown.bind(this));
    window.addEventListener('mouseup', this.handleMouseUp.bind(this));
    window.addEventListener('mousemove', this.handleMouseMove.bind(this));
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
      case 'KeyQ':
        this.inputState.cameraLeft = true;
        event.preventDefault();
        break;
      case 'KeyE':
        this.inputState.cameraRight = true;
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
      case 'KeyQ':
        this.inputState.cameraLeft = false;
        break;
      case 'KeyE':
        this.inputState.cameraRight = false;
        break;
    }
  }

  private handleWindowBlur(): void {
    this.inputState.left = false;
    this.inputState.right = false;
    this.inputState.forward = false;
    this.inputState.backward = false;
    this.inputState.space = false;
    this.inputState.cameraLeft = false;
    this.inputState.cameraRight = false;
    this.keysPressed.clear();
    this.emit('windowBlur');
  }

  private handleMouseDown(event: MouseEvent): void {
    // Only start dragging with left mouse button
    if (event.button === 0) {
      this.isMouseDragging = true;
      event.preventDefault();
    }
  }

  private handleMouseUp(event: MouseEvent): void {
    if (event.button === 0) {
      this.isMouseDragging = false;
      this.mouseMovement.x = 0;
      this.mouseMovement.y = 0;
    }
  }

  private handleMouseMove(event: MouseEvent): void {
    if (this.isMouseDragging) {
      this.mouseMovement.x = event.movementX;
      this.mouseMovement.y = event.movementY;
    }
  }

  getMouseMovement(): { x: number; y: number } {
    const movement = { ...this.mouseMovement };
    // Reset movement after reading
    this.mouseMovement.x = 0;
    this.mouseMovement.y = 0;
    return movement;
  }

  getInputState(): InputState {
    return { ...this.inputState };
  }

  destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown.bind(this));
    window.removeEventListener('keyup', this.handleKeyUp.bind(this));
    window.removeEventListener('blur', this.handleWindowBlur.bind(this));
    window.removeEventListener('mousedown', this.handleMouseDown.bind(this));
    window.removeEventListener('mouseup', this.handleMouseUp.bind(this));
    window.removeEventListener('mousemove', this.handleMouseMove.bind(this));
    this.removeAllListeners();
  }
}