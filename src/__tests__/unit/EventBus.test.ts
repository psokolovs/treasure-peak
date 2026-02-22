import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EventBus } from '../../game/systems/EventBus';

describe('EventBus', () => {
  let bus: EventBus;

  beforeEach(() => {
    EventBus.resetInstance();
    bus = new EventBus();
  });

  // -----------------------------------------------------------------------
  // on / off subscribing and unsubscribing
  // -----------------------------------------------------------------------
  describe('on / off', () => {
    it('registers a listener and calls it on emit', () => {
      const cb = vi.fn();
      bus.on('test', cb);
      bus.emit('test');
      expect(cb).toHaveBeenCalledOnce();
    });

    it('returns an unsubscribe function from on()', () => {
      const cb = vi.fn();
      const unsub = bus.on('test', cb);
      unsub();
      bus.emit('test');
      expect(cb).not.toHaveBeenCalled();
    });

    it('off removes a specific listener', () => {
      const cb1 = vi.fn();
      const cb2 = vi.fn();
      bus.on('test', cb1);
      bus.on('test', cb2);
      bus.off('test', cb1);
      bus.emit('test');
      expect(cb1).not.toHaveBeenCalled();
      expect(cb2).toHaveBeenCalledOnce();
    });

    it('off on non-existent event does nothing', () => {
      const cb = vi.fn();
      expect(() => bus.off('nonexistent', cb)).not.toThrow();
    });

    it('supports multiple listeners on the same event', () => {
      const cb1 = vi.fn();
      const cb2 = vi.fn();
      const cb3 = vi.fn();
      bus.on('evt', cb1);
      bus.on('evt', cb2);
      bus.on('evt', cb3);
      bus.emit('evt');
      expect(cb1).toHaveBeenCalledOnce();
      expect(cb2).toHaveBeenCalledOnce();
      expect(cb3).toHaveBeenCalledOnce();
    });

    it('same callback registered twice is only stored once (Set semantics)', () => {
      const cb = vi.fn();
      bus.on('evt', cb);
      bus.on('evt', cb);
      bus.emit('evt');
      expect(cb).toHaveBeenCalledTimes(1);
    });
  });

  // -----------------------------------------------------------------------
  // emit triggers callbacks with args
  // -----------------------------------------------------------------------
  describe('emit', () => {
    it('passes arguments to listeners', () => {
      const cb = vi.fn();
      bus.on('data', cb);
      bus.emit('data', 42, 'hello', { key: 'value' });
      expect(cb).toHaveBeenCalledWith(42, 'hello', { key: 'value' });
    });

    it('emitting an event with no listeners does nothing', () => {
      expect(() => bus.emit('noListeners', 1, 2, 3)).not.toThrow();
    });

    it('listeners receive each emission independently', () => {
      const cb = vi.fn();
      bus.on('ping', cb);
      bus.emit('ping', 'a');
      bus.emit('ping', 'b');
      expect(cb).toHaveBeenCalledTimes(2);
      expect(cb).toHaveBeenNthCalledWith(1, 'a');
      expect(cb).toHaveBeenNthCalledWith(2, 'b');
    });
  });

  // -----------------------------------------------------------------------
  // emit handles errors in listeners gracefully
  // -----------------------------------------------------------------------
  describe('error handling in emit', () => {
    it('a throwing listener does not prevent other listeners from running', () => {
      const cb1 = vi.fn(() => {
        throw new Error('boom');
      });
      const cb2 = vi.fn();

      bus.on('err', cb1);
      bus.on('err', cb2);

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      bus.emit('err');
      consoleSpy.mockRestore();

      expect(cb1).toHaveBeenCalled();
      expect(cb2).toHaveBeenCalled();
    });

    it('logs the error via console.error', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      bus.on('bad', () => {
        throw new Error('oops');
      });
      bus.emit('bad');

      expect(consoleSpy).toHaveBeenCalledOnce();
      expect(consoleSpy.mock.calls[0][0]).toContain('EventBus');
      consoleSpy.mockRestore();
    });
  });

  // -----------------------------------------------------------------------
  // removeAll clears everything
  // -----------------------------------------------------------------------
  describe('removeAll', () => {
    it('removes all listeners for all events', () => {
      const cb1 = vi.fn();
      const cb2 = vi.fn();
      bus.on('a', cb1);
      bus.on('b', cb2);

      bus.removeAll();

      bus.emit('a');
      bus.emit('b');
      expect(cb1).not.toHaveBeenCalled();
      expect(cb2).not.toHaveBeenCalled();
    });

    it('listenerCount returns 0 after removeAll', () => {
      bus.on('x', vi.fn());
      bus.on('x', vi.fn());
      bus.removeAll();
      expect(bus.listenerCount('x')).toBe(0);
    });
  });

  // -----------------------------------------------------------------------
  // listenerCount
  // -----------------------------------------------------------------------
  describe('listenerCount', () => {
    it('returns 0 for event with no listeners', () => {
      expect(bus.listenerCount('unknown')).toBe(0);
    });

    it('returns correct count after adding listeners', () => {
      bus.on('evt', vi.fn());
      bus.on('evt', vi.fn());
      expect(bus.listenerCount('evt')).toBe(2);
    });

    it('decreases after removing a listener', () => {
      const cb = vi.fn();
      bus.on('evt', cb);
      bus.on('evt', vi.fn());
      expect(bus.listenerCount('evt')).toBe(2);
      bus.off('evt', cb);
      expect(bus.listenerCount('evt')).toBe(1);
    });
  });

  // -----------------------------------------------------------------------
  // Singleton getInstance pattern
  // -----------------------------------------------------------------------
  describe('getInstance (singleton)', () => {
    it('returns the same instance on repeated calls', () => {
      const a = EventBus.getInstance();
      const b = EventBus.getInstance();
      expect(a).toBe(b);
    });

    it('instance is an EventBus', () => {
      expect(EventBus.getInstance()).toBeInstanceOf(EventBus);
    });
  });

  // -----------------------------------------------------------------------
  // resetInstance creates a fresh instance
  // -----------------------------------------------------------------------
  describe('resetInstance', () => {
    it('creates a fresh instance after reset', () => {
      const first = EventBus.getInstance();
      EventBus.resetInstance();
      const second = EventBus.getInstance();
      expect(first).not.toBe(second);
    });

    it('old instance listeners are cleared on reset', () => {
      const instance = EventBus.getInstance();
      const cb = vi.fn();
      instance.on('test', cb);

      EventBus.resetInstance();

      instance.emit('test');
      expect(cb).not.toHaveBeenCalled();
    });

    it('new instance starts with zero listeners', () => {
      const old = EventBus.getInstance();
      old.on('evt', vi.fn());
      EventBus.resetInstance();
      const fresh = EventBus.getInstance();
      expect(fresh.listenerCount('evt')).toBe(0);
    });
  });
});
