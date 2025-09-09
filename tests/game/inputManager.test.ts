import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { InputManager } from '../../src/game/inputManager';
import { createMockKeyboardEvent } from '../../src/test/testUtils';

describe('InputManager', () => {
  let inputManager: InputManager;

  beforeEach(() => {
    inputManager = new InputManager();
  });

  afterEach(() => {
    inputManager.destroy();
  });

  describe('keyboard input', () => {
    it('should detect left arrow key press', () => {
      const event = createMockKeyboardEvent('keydown', 'ArrowLeft');
      window.dispatchEvent(event);
      
      const state = inputManager.getInputState();
      expect(state.left).toBe(true);
    });

    it('should detect right arrow key press', () => {
      const event = createMockKeyboardEvent('keydown', 'ArrowRight');
      window.dispatchEvent(event);
      
      const state = inputManager.getInputState();
      expect(state.right).toBe(true);
    });

    it('should detect space key press', () => {
      const event = createMockKeyboardEvent('keydown', 'Space');
      window.dispatchEvent(event);
      
      const state = inputManager.getInputState();
      expect(state.space).toBe(true);
    });

    it('should detect A key as left movement', () => {
      const event = createMockKeyboardEvent('keydown', 'KeyA');
      window.dispatchEvent(event);
      
      const state = inputManager.getInputState();
      expect(state.left).toBe(true);
    });

    it('should detect D key as right movement', () => {
      const event = createMockKeyboardEvent('keydown', 'KeyD');
      window.dispatchEvent(event);
      
      const state = inputManager.getInputState();
      expect(state.right).toBe(true);
    });

    it('should detect W key as forward movement', () => {
      const event = createMockKeyboardEvent('keydown', 'KeyW');
      window.dispatchEvent(event);
      
      const state = inputManager.getInputState();
      expect(state.forward).toBe(true);
    });

    it('should detect S key as backward movement', () => {
      const event = createMockKeyboardEvent('keydown', 'KeyS');
      window.dispatchEvent(event);
      
      const state = inputManager.getInputState();
      expect(state.backward).toBe(true);
    });

    it('should detect up arrow key as forward movement', () => {
      const event = createMockKeyboardEvent('keydown', 'ArrowUp');
      window.dispatchEvent(event);
      
      const state = inputManager.getInputState();
      expect(state.forward).toBe(true);
    });

    it('should detect down arrow key as backward movement', () => {
      const event = createMockKeyboardEvent('keydown', 'ArrowDown');
      window.dispatchEvent(event);
      
      const state = inputManager.getInputState();
      expect(state.backward).toBe(true);
    });
  });

  describe('key release', () => {
    it('should reset left state on key up', () => {
      const downEvent = createMockKeyboardEvent('keydown', 'ArrowLeft');
      const upEvent = createMockKeyboardEvent('keyup', 'ArrowLeft');
      
      window.dispatchEvent(downEvent);
      expect(inputManager.getInputState().left).toBe(true);
      
      window.dispatchEvent(upEvent);
      expect(inputManager.getInputState().left).toBe(false);
    });

    it('should reset right state on key up', () => {
      const downEvent = createMockKeyboardEvent('keydown', 'ArrowRight');
      const upEvent = createMockKeyboardEvent('keyup', 'ArrowRight');
      
      window.dispatchEvent(downEvent);
      expect(inputManager.getInputState().right).toBe(true);
      
      window.dispatchEvent(upEvent);
      expect(inputManager.getInputState().right).toBe(false);
    });

    it('should reset space state on key up', () => {
      const downEvent = createMockKeyboardEvent('keydown', 'Space');
      const upEvent = createMockKeyboardEvent('keyup', 'Space');
      
      window.dispatchEvent(downEvent);
      expect(inputManager.getInputState().space).toBe(true);
      
      window.dispatchEvent(upEvent);
      expect(inputManager.getInputState().space).toBe(false);
    });

    it('should reset forward state on key up', () => {
      const downEvent = createMockKeyboardEvent('keydown', 'KeyW');
      const upEvent = createMockKeyboardEvent('keyup', 'KeyW');
      
      window.dispatchEvent(downEvent);
      expect(inputManager.getInputState().forward).toBe(true);
      
      window.dispatchEvent(upEvent);
      expect(inputManager.getInputState().forward).toBe(false);
    });

    it('should reset backward state on key up', () => {
      const downEvent = createMockKeyboardEvent('keydown', 'KeyS');
      const upEvent = createMockKeyboardEvent('keyup', 'KeyS');
      
      window.dispatchEvent(downEvent);
      expect(inputManager.getInputState().backward).toBe(true);
      
      window.dispatchEvent(upEvent);
      expect(inputManager.getInputState().backward).toBe(false);
    });
  });

  describe('special key events', () => {
    it('should emit spacePressed event on space key', () => {
      const callback = vi.fn();
      inputManager.on('spacePressed', callback);
      
      const event = createMockKeyboardEvent('keydown', 'Space');
      window.dispatchEvent(event);
      
      expect(callback).toHaveBeenCalled();
    });

    it('should emit pausePressed event on P key', () => {
      const callback = vi.fn();
      inputManager.on('pausePressed', callback);
      
      const event = createMockKeyboardEvent('keydown', 'KeyP');
      window.dispatchEvent(event);
      
      expect(callback).toHaveBeenCalled();
    });

    it('should emit resetPressed event on R key', () => {
      const callback = vi.fn();
      inputManager.on('resetPressed', callback);
      
      const event = createMockKeyboardEvent('keydown', 'KeyR');
      window.dispatchEvent(event);
      
      expect(callback).toHaveBeenCalled();
    });

    it('should emit windowBlur event on window blur', () => {
      const callback = vi.fn();
      inputManager.on('windowBlur', callback);
      
      const event = new Event('blur');
      window.dispatchEvent(event);
      
      expect(callback).toHaveBeenCalled();
    });
  });

  describe('key repeat prevention', () => {
    it('should not register repeated key presses', () => {
      const callback = vi.fn();
      inputManager.on('spacePressed', callback);
      
      const event1 = createMockKeyboardEvent('keydown', 'Space');
      const event2 = createMockKeyboardEvent('keydown', 'Space');
      
      window.dispatchEvent(event1);
      window.dispatchEvent(event2);
      
      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  describe('window blur handling', () => {
    it('should reset all input states on window blur', () => {
      const leftEvent = createMockKeyboardEvent('keydown', 'ArrowLeft');
      const rightEvent = createMockKeyboardEvent('keydown', 'ArrowRight');
      const forwardEvent = createMockKeyboardEvent('keydown', 'KeyW');
      const backwardEvent = createMockKeyboardEvent('keydown', 'KeyS');
      const spaceEvent = createMockKeyboardEvent('keydown', 'Space');
      
      window.dispatchEvent(leftEvent);
      window.dispatchEvent(rightEvent);
      window.dispatchEvent(forwardEvent);
      window.dispatchEvent(backwardEvent);
      window.dispatchEvent(spaceEvent);
      
      const blurEvent = new Event('blur');
      window.dispatchEvent(blurEvent);
      
      const state = inputManager.getInputState();
      expect(state.left).toBe(false);
      expect(state.right).toBe(false);
      expect(state.forward).toBe(false);
      expect(state.backward).toBe(false);
      expect(state.space).toBe(false);
    });
  });

  describe('cleanup', () => {
    it('should remove event listeners on destroy', () => {
      const callback = vi.fn();
      inputManager.on('spacePressed', callback);
      
      inputManager.destroy();
      
      const event = createMockKeyboardEvent('keydown', 'Space');
      window.dispatchEvent(event);
      
      expect(callback).not.toHaveBeenCalled();
    });
  });
});