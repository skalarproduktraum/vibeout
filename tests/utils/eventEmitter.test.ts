import { describe, it, expect, vi } from 'vitest';
import { EventEmitter } from '../../src/utils/eventEmitter';

describe('EventEmitter', () => {
  it('should register and emit events', () => {
    const emitter = new EventEmitter();
    const callback = vi.fn();
    
    emitter.on('test', callback);
    emitter.emit('test', 'data');
    
    expect(callback).toHaveBeenCalledWith('data');
  });

  it('should support multiple listeners for the same event', () => {
    const emitter = new EventEmitter();
    const callback1 = vi.fn();
    const callback2 = vi.fn();
    
    emitter.on('test', callback1);
    emitter.on('test', callback2);
    emitter.emit('test', 'data');
    
    expect(callback1).toHaveBeenCalledWith('data');
    expect(callback2).toHaveBeenCalledWith('data');
  });

  it('should remove listeners correctly', () => {
    const emitter = new EventEmitter();
    const callback = vi.fn();
    
    emitter.on('test', callback);
    emitter.off('test', callback);
    emitter.emit('test', 'data');
    
    expect(callback).not.toHaveBeenCalled();
  });

  it('should handle errors in listeners gracefully', () => {
    const emitter = new EventEmitter();
    const errorCallback = vi.fn(() => {
      throw new Error('Test error');
    });
    const normalCallback = vi.fn();
    
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    emitter.on('test', errorCallback);
    emitter.on('test', normalCallback);
    emitter.emit('test', 'data');
    
    expect(errorCallback).toHaveBeenCalled();
    expect(normalCallback).toHaveBeenCalled();
    expect(consoleSpy).toHaveBeenCalled();
    
    consoleSpy.mockRestore();
  });

  it('should remove all listeners when requested', () => {
    const emitter = new EventEmitter();
    const callback1 = vi.fn();
    const callback2 = vi.fn();
    
    emitter.on('test1', callback1);
    emitter.on('test2', callback2);
    emitter.removeAllListeners();
    
    emitter.emit('test1', 'data');
    emitter.emit('test2', 'data');
    
    expect(callback1).not.toHaveBeenCalled();
    expect(callback2).not.toHaveBeenCalled();
  });

  it('should remove listeners for specific event only', () => {
    const emitter = new EventEmitter();
    const callback1 = vi.fn();
    const callback2 = vi.fn();
    
    emitter.on('test1', callback1);
    emitter.on('test2', callback2);
    emitter.removeAllListeners('test1');
    
    emitter.emit('test1', 'data');
    emitter.emit('test2', 'data');
    
    expect(callback1).not.toHaveBeenCalled();
    expect(callback2).toHaveBeenCalled();
  });
});