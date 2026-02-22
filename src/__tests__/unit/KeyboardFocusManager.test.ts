import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { KeyboardFocusManager, FocusableItem } from '../../game/systems/KeyboardFocusManager';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

function createMockScene() {
  const listeners: Map<string, Function[]> = new Map();

  const keyboard = {
    on(event: string, callback: Function) {
      if (!listeners.has(event)) listeners.set(event, []);
      listeners.get(event)!.push(callback);
    },
    off(event: string, callback: Function) {
      const cbs = listeners.get(event);
      if (cbs) {
        const idx = cbs.indexOf(callback);
        if (idx >= 0) cbs.splice(idx, 1);
      }
    },
  };

  const graphics = {
    setDepth: vi.fn().mockReturnThis(),
    clear: vi.fn(),
    lineStyle: vi.fn(),
    strokeRoundedRect: vi.fn(),
    destroy: vi.fn(),
  };

  const scene = {
    input: { keyboard },
    add: {
      graphics: vi.fn(() => graphics),
    },
  } as any;

  return {
    scene,
    graphics,
    listeners,
    fireKey(key: string) {
      const event = { key, preventDefault: vi.fn() } as unknown as KeyboardEvent;
      for (const cb of listeners.get('keydown') ?? []) {
        cb(event);
      }
      return event;
    },
  };
}

function createMockItem(id: string, overrides?: Partial<FocusableItem>): FocusableItem {
  return {
    id,
    gameObject: {
      getBounds: () => ({ x: 0, y: 0, width: 100, height: 40 }),
      emit: vi.fn(),
    } as any,
    onActivate: vi.fn(),
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('KeyboardFocusManager', () => {
  let mock: ReturnType<typeof createMockScene>;

  beforeEach(() => {
    mock = createMockScene();
  });

  // -----------------------------------------------------------------------
  // Vertical navigation
  // -----------------------------------------------------------------------
  describe('vertical navigation', () => {
    it('ArrowDown moves focus forward', () => {
      const items = [createMockItem('a'), createMockItem('b'), createMockItem('c')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      expect(fm.getCurrentIndex()).toBe(0);
      mock.fireKey('ArrowDown');
      expect(fm.getCurrentIndex()).toBe(1);
      mock.fireKey('ArrowDown');
      expect(fm.getCurrentIndex()).toBe(2);
    });

    it('ArrowUp moves focus backward', () => {
      const items = [createMockItem('a'), createMockItem('b'), createMockItem('c')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
        initialIndex: 2,
      });

      expect(fm.getCurrentIndex()).toBe(2);
      mock.fireKey('ArrowUp');
      expect(fm.getCurrentIndex()).toBe(1);
    });

    it('wraps around by default', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      mock.fireKey('ArrowUp'); // wrap from 0 to 1
      expect(fm.getCurrentIndex()).toBe(1);

      mock.fireKey('ArrowDown'); // wrap from 1 to 0
      expect(fm.getCurrentIndex()).toBe(0);
    });

    it('does not wrap when wrap=false', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
        wrap: false,
      });

      mock.fireKey('ArrowUp'); // should stay at 0
      expect(fm.getCurrentIndex()).toBe(0);

      mock.fireKey('ArrowDown');
      mock.fireKey('ArrowDown'); // should stay at 1
      expect(fm.getCurrentIndex()).toBe(1);
    });

    it('ignores ArrowLeft/Right in vertical mode', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      mock.fireKey('ArrowRight');
      expect(fm.getCurrentIndex()).toBe(0);
      mock.fireKey('ArrowLeft');
      expect(fm.getCurrentIndex()).toBe(0);
    });
  });

  // -----------------------------------------------------------------------
  // Horizontal navigation
  // -----------------------------------------------------------------------
  describe('horizontal navigation', () => {
    it('ArrowRight moves forward, ArrowLeft moves backward', () => {
      const items = [createMockItem('a'), createMockItem('b'), createMockItem('c')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'horizontal',
      });

      mock.fireKey('ArrowRight');
      expect(fm.getCurrentIndex()).toBe(1);
      mock.fireKey('ArrowLeft');
      expect(fm.getCurrentIndex()).toBe(0);
    });

    it('ignores ArrowUp/Down in horizontal mode', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'horizontal',
      });

      mock.fireKey('ArrowUp');
      expect(fm.getCurrentIndex()).toBe(0);
      mock.fireKey('ArrowDown');
      expect(fm.getCurrentIndex()).toBe(0);
    });
  });

  // -----------------------------------------------------------------------
  // Grid navigation
  // -----------------------------------------------------------------------
  describe('grid navigation', () => {
    it('navigates in 2D grid', () => {
      const items = [
        createMockItem('a', { row: 0, column: 0 }),
        createMockItem('b', { row: 0, column: 1 }),
        createMockItem('c', { row: 1, column: 0 }),
        createMockItem('d', { row: 1, column: 1 }),
      ];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'grid',
      });

      expect(fm.getCurrentIndex()).toBe(0); // a
      mock.fireKey('ArrowRight');
      expect(fm.getCurrentIndex()).toBe(1); // b
      mock.fireKey('ArrowDown');
      expect(fm.getCurrentIndex()).toBe(3); // d
      mock.fireKey('ArrowLeft');
      expect(fm.getCurrentIndex()).toBe(2); // c
      mock.fireKey('ArrowUp');
      expect(fm.getCurrentIndex()).toBe(0); // a
    });

    it('stays put when no item in target direction (no wrap)', () => {
      const items = [
        createMockItem('a', { row: 0, column: 0 }),
        createMockItem('b', { row: 0, column: 1 }),
      ];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'grid',
        wrap: false,
      });

      mock.fireKey('ArrowUp'); // no row -1
      expect(fm.getCurrentIndex()).toBe(0);
    });
  });

  // -----------------------------------------------------------------------
  // Activation
  // -----------------------------------------------------------------------
  describe('activation', () => {
    it('Enter activates the focused item', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      mock.fireKey('Enter');
      expect(items[0].onActivate).toHaveBeenCalledOnce();
      expect(items[1].onActivate).not.toHaveBeenCalled();
    });

    it('Space activates the focused item', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
        initialIndex: 1,
      });

      mock.fireKey(' ');
      expect(items[1].onActivate).toHaveBeenCalledOnce();
    });
  });

  // -----------------------------------------------------------------------
  // Escape
  // -----------------------------------------------------------------------
  describe('escape', () => {
    it('calls onEscape when provided', () => {
      const onEscape = vi.fn();
      const items = [createMockItem('a')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
        onEscape,
      });

      mock.fireKey('Escape');
      expect(onEscape).toHaveBeenCalledOnce();
    });

    it('does nothing for Escape when onEscape not provided', () => {
      const items = [createMockItem('a')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      // Should not throw
      expect(() => mock.fireKey('Escape')).not.toThrow();
    });
  });

  // -----------------------------------------------------------------------
  // Destroy
  // -----------------------------------------------------------------------
  describe('destroy', () => {
    it('removes keyboard listener and destroys graphics', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      fm.destroy();

      // Keyboard handler should be removed
      mock.fireKey('ArrowDown');
      expect(fm.getCurrentIndex()).toBe(0); // no change

      expect(mock.graphics.destroy).toHaveBeenCalled();
    });

    it('double destroy is safe', () => {
      const items = [createMockItem('a')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      fm.destroy();
      expect(() => fm.destroy()).not.toThrow();
    });
  });

  // -----------------------------------------------------------------------
  // setItems
  // -----------------------------------------------------------------------
  describe('setItems', () => {
    it('resets focus to 0 when items change', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
        initialIndex: 1,
      });

      expect(fm.getCurrentIndex()).toBe(1);

      const newItems = [createMockItem('c'), createMockItem('d'), createMockItem('e')];
      fm.setItems(newItems);

      expect(fm.getCurrentIndex()).toBe(0);
    });
  });

  // -----------------------------------------------------------------------
  // focusIndex
  // -----------------------------------------------------------------------
  describe('focusIndex', () => {
    it('sets focus to specified index', () => {
      const items = [createMockItem('a'), createMockItem('b'), createMockItem('c')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      fm.focusIndex(2);
      expect(fm.getCurrentIndex()).toBe(2);
    });

    it('ignores out-of-bounds index', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      fm.focusIndex(5);
      expect(fm.getCurrentIndex()).toBe(0);

      fm.focusIndex(-1);
      expect(fm.getCurrentIndex()).toBe(0);
    });
  });

  // -----------------------------------------------------------------------
  // Hover events
  // -----------------------------------------------------------------------
  describe('hover events', () => {
    it('emits pointerover on focused item and pointerout on previous', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      // Initial focus on item 0 - should have emitted pointerover
      expect(items[0].gameObject.emit).toHaveBeenCalledWith('pointerover', items[0].gameObject);

      mock.fireKey('ArrowDown');

      // item 0 should get pointerout, item 1 should get pointerover
      expect(items[0].gameObject.emit).toHaveBeenCalledWith('pointerout', items[0].gameObject);
      expect(items[1].gameObject.emit).toHaveBeenCalledWith('pointerover', items[1].gameObject);
    });
  });

  // -----------------------------------------------------------------------
  // Focus ring drawing
  // -----------------------------------------------------------------------
  describe('focus ring', () => {
    it('draws a focus ring on initialization', () => {
      const items = [createMockItem('a')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      expect(mock.graphics.lineStyle).toHaveBeenCalled();
      expect(mock.graphics.strokeRoundedRect).toHaveBeenCalled();
    });

    it('redraws focus ring on navigation', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      mock.graphics.clear.mockClear();
      mock.graphics.strokeRoundedRect.mockClear();

      mock.fireKey('ArrowDown');

      expect(mock.graphics.clear).toHaveBeenCalled();
      expect(mock.graphics.strokeRoundedRect).toHaveBeenCalled();
    });
  });

  // -----------------------------------------------------------------------
  // Empty items
  // -----------------------------------------------------------------------
  describe('empty items', () => {
    it('handles empty items list gracefully', () => {
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items: [],
        layout: 'vertical',
      });

      expect(() => mock.fireKey('ArrowDown')).not.toThrow();
      expect(() => mock.fireKey('Enter')).not.toThrow();
    });
  });

  // -----------------------------------------------------------------------
  // preventDefault
  // -----------------------------------------------------------------------
  describe('preventDefault', () => {
    it('prevents default on arrow keys', () => {
      const items = [createMockItem('a'), createMockItem('b')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      const event = mock.fireKey('ArrowDown');
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('prevents default on Enter', () => {
      const items = [createMockItem('a')];
      const fm = new KeyboardFocusManager({
        scene: mock.scene,
        items,
        layout: 'vertical',
      });

      const event = mock.fireKey('Enter');
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });
});
