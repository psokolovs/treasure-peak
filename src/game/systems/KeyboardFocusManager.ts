import Phaser from 'phaser';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface FocusableItem {
  id: string;
  gameObject: Phaser.GameObjects.GameObject;
  onActivate: () => void;
  column?: number;
  row?: number;
}

export type FocusLayout = 'vertical' | 'horizontal' | 'grid';

export interface KeyboardFocusManagerConfig {
  scene: Phaser.Scene;
  items: FocusableItem[];
  layout?: FocusLayout;
  wrap?: boolean;
  focusColor?: number;
  focusThickness?: number;
  focusPadding?: number;
  initialIndex?: number;
  onEscape?: () => void;
}

// ---------------------------------------------------------------------------
// KeyboardFocusManager
// ---------------------------------------------------------------------------

export class KeyboardFocusManager {
  private scene: Phaser.Scene;
  private items: FocusableItem[];
  private layout: FocusLayout;
  private wrap: boolean;
  private focusColor: number;
  private focusThickness: number;
  private focusPadding: number;
  private onEscape?: () => void;
  private currentIndex: number;
  private focusRing: Phaser.GameObjects.Graphics;
  private keyHandler: (event: KeyboardEvent) => void;
  private destroyed = false;

  constructor(config: KeyboardFocusManagerConfig) {
    this.scene = config.scene;
    this.items = config.items;
    this.layout = config.layout ?? 'vertical';
    this.wrap = config.wrap ?? true;
    this.focusColor = config.focusColor ?? 0xffd700;
    this.focusThickness = config.focusThickness ?? 3;
    this.focusPadding = config.focusPadding ?? 4;
    this.onEscape = config.onEscape;
    this.currentIndex = config.initialIndex ?? 0;

    this.focusRing = this.scene.add.graphics().setDepth(100);

    this.keyHandler = this.handleKey.bind(this);
    this.scene.input.keyboard!.on('keydown', this.keyHandler);

    if (this.items.length > 0) {
      this.updateFocusRing();
      this.emitHover(this.currentIndex);
    }
  }

  // ------------------------------------------------------------------
  // Public API
  // ------------------------------------------------------------------

  getCurrentIndex(): number {
    return this.currentIndex;
  }

  focusIndex(index: number): void {
    if (index < 0 || index >= this.items.length) return;
    const prev = this.currentIndex;
    this.currentIndex = index;
    this.onFocusChanged(prev);
  }

  setItems(items: FocusableItem[]): void {
    if (this.items.length > 0) {
      this.emitUnhover(this.currentIndex);
    }
    this.items = items;
    this.currentIndex = 0;
    if (this.items.length > 0) {
      this.updateFocusRing();
      this.emitHover(this.currentIndex);
    } else {
      this.focusRing.clear();
    }
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.scene.input.keyboard?.off('keydown', this.keyHandler);
    this.focusRing.destroy();
  }

  // ------------------------------------------------------------------
  // Key handling
  // ------------------------------------------------------------------

  private handleKey(event: KeyboardEvent): void {
    if (this.destroyed || this.items.length === 0) return;

    switch (event.key) {
      case 'ArrowUp':
        if (this.layout === 'vertical' || this.layout === 'grid') {
          event.preventDefault();
          this.navigate('up');
        }
        break;
      case 'ArrowDown':
        if (this.layout === 'vertical' || this.layout === 'grid') {
          event.preventDefault();
          this.navigate('down');
        }
        break;
      case 'ArrowLeft':
        if (this.layout === 'horizontal' || this.layout === 'grid') {
          event.preventDefault();
          this.navigate('left');
        }
        break;
      case 'ArrowRight':
        if (this.layout === 'horizontal' || this.layout === 'grid') {
          event.preventDefault();
          this.navigate('right');
        }
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.items[this.currentIndex].onActivate();
        break;
      case 'Escape':
        if (this.onEscape) {
          event.preventDefault();
          this.onEscape();
        }
        break;
    }
  }

  private navigate(direction: 'up' | 'down' | 'left' | 'right'): void {
    const prev = this.currentIndex;
    let next: number;

    if (this.layout === 'grid') {
      next = this.navigateGrid(direction);
    } else {
      const delta = (direction === 'down' || direction === 'right') ? 1 : -1;
      next = this.currentIndex + delta;

      if (this.wrap) {
        next = ((next % this.items.length) + this.items.length) % this.items.length;
      } else {
        next = Math.max(0, Math.min(this.items.length - 1, next));
      }
    }

    if (next !== prev) {
      this.currentIndex = next;
      this.onFocusChanged(prev);
    }
  }

  private navigateGrid(direction: 'up' | 'down' | 'left' | 'right'): number {
    const current = this.items[this.currentIndex];
    const curRow = current.row ?? 0;
    const curCol = current.column ?? 0;

    let targetRow = curRow;
    let targetCol = curCol;

    switch (direction) {
      case 'up': targetRow = curRow - 1; break;
      case 'down': targetRow = curRow + 1; break;
      case 'left': targetCol = curCol - 1; break;
      case 'right': targetCol = curCol + 1; break;
    }

    // Find exact match first
    const exact = this.items.findIndex(
      (item) => (item.row ?? 0) === targetRow && (item.column ?? 0) === targetCol,
    );
    if (exact >= 0) return exact;

    if (this.wrap) {
      // Wrap: find item in target direction
      if (direction === 'left' || direction === 'right') {
        // Find max column in current row
        const rowItems = this.items.filter((item) => (item.row ?? 0) === curRow);
        if (rowItems.length <= 1) return this.currentIndex;
        const cols = rowItems.map((item) => item.column ?? 0);
        const maxCol = Math.max(...cols);
        const minCol = Math.min(...cols);
        if (direction === 'right' && curCol >= maxCol) targetCol = minCol;
        else if (direction === 'left' && curCol <= minCol) targetCol = maxCol;
        const wrapped = this.items.findIndex(
          (item) => (item.row ?? 0) === curRow && (item.column ?? 0) === targetCol,
        );
        if (wrapped >= 0) return wrapped;
      } else {
        // Vertical wrap: find same column in target row
        const colItems = this.items.filter((item) => (item.column ?? 0) === curCol);
        if (colItems.length <= 1) return this.currentIndex;
        const rows = colItems.map((item) => item.row ?? 0);
        const maxRow = Math.max(...rows);
        const minRow = Math.min(...rows);
        if (direction === 'down' && curRow >= maxRow) targetRow = minRow;
        else if (direction === 'up' && curRow <= minRow) targetRow = maxRow;
        const wrapped = this.items.findIndex(
          (item) => (item.row ?? 0) === targetRow && (item.column ?? 0) === curCol,
        );
        if (wrapped >= 0) return wrapped;
      }
    }

    return this.currentIndex;
  }

  // ------------------------------------------------------------------
  // Focus ring & hover
  // ------------------------------------------------------------------

  private onFocusChanged(prevIndex: number): void {
    this.emitUnhover(prevIndex);
    this.updateFocusRing();
    this.emitHover(this.currentIndex);
  }

  private updateFocusRing(): void {
    this.focusRing.clear();
    if (this.items.length === 0) return;

    const item = this.items[this.currentIndex];
    const go = item.gameObject;
    const bounds = (go as any).getBounds?.();
    if (!bounds) return;

    const pad = this.focusPadding;
    this.focusRing.lineStyle(this.focusThickness, this.focusColor, 1);
    this.focusRing.strokeRoundedRect(
      bounds.x - pad,
      bounds.y - pad,
      bounds.width + pad * 2,
      bounds.height + pad * 2,
      6,
    );
  }

  private emitHover(index: number): void {
    if (index < 0 || index >= this.items.length) return;
    const go = this.items[index].gameObject;
    if ((go as any).emit) {
      (go as any).emit('pointerover', go);
    }
  }

  private emitUnhover(index: number): void {
    if (index < 0 || index >= this.items.length) return;
    const go = this.items[index].gameObject;
    if ((go as any).emit) {
      (go as any).emit('pointerout', go);
    }
  }
}
