import Phaser from 'phaser';
import { BaseScene } from './BaseScene';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface GoldRoomInitData {
  roomType: string;
  rank: number;
  tier: number;
  onComplete: (correct: boolean) => void;
}

interface WeightBlock {
  value: number;
  isMystery: boolean;       // "?" bag whose value player must deduce
  mysteryActual?: number;   // hidden actual value for mystery bags
  sprite: Phaser.GameObjects.Container;
  onPan: 'left' | 'right' | null;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const W = 800;
const H = 600;
const BG_COLOR = 0x3a2a0a;
const GOLD_ACCENT = 0xffd700;
const PAN_Y = 260;
const LEFT_PAN_X = 240;
const RIGHT_PAN_X = 560;
const SCALE_FULCRUM_X = 400;
const SCALE_FULCRUM_Y = 200;
const BEAM_HALF_WIDTH = 180;
const TRAY_WIDTH = 120;
const TRAY_HEIGHT = 10;
const MAX_WEIGHTS_PER_PAN = 3;
const WEIGHT_TRAY_Y = 480;

const WEIGHT_COLORS: Record<number, number> = {
  1: 0xcccccc,
  2: 0xaaaaff,
  3: 0xaaffaa,
  5: 0xffcc66,
  10: 0xff8844,
  20: 0xff4488,
};

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

export class GoldRoomScene extends BaseScene {
  private initData!: GoldRoomInitData;

  // Puzzle state
  private targetWeight = 0;
  private targetSide: 'left' | 'right' = 'left';
  private weights: WeightBlock[] = [];
  private leftPanWeights: WeightBlock[] = [];
  private rightPanWeights: WeightBlock[] = [];
  private completed = false;

  // Graphics
  private scaleGraphics!: Phaser.GameObjects.Graphics;
  private beamGraphics!: Phaser.GameObjects.Graphics;
  private leftWeightText!: Phaser.GameObjects.Text;
  private rightWeightText!: Phaser.GameObjects.Text;
  private feedbackText!: Phaser.GameObjects.Text;
  private currentTilt = 0; // degrees: negative = left heavy, positive = right heavy

  // Drag state
  private draggedWeight: WeightBlock | null = null;
  private dragOffsetX = 0;
  private dragOffsetY = 0;

  // Keyboard navigation state
  private selectedWeightIndex = 0;
  private weightFocusRing!: Phaser.GameObjects.Graphics;

  constructor() {
    super({ key: 'GoldRoomScene' });
  }

  // ------------------------------------------------------------------
  // Lifecycle
  // ------------------------------------------------------------------

  init(data: GoldRoomInitData): void {
    this.initData = data;
    this.completed = false;
    this.weights = [];
    this.leftPanWeights = [];
    this.rightPanWeights = [];
    this.currentTilt = 0;
    this.draggedWeight = null;
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // -- Background --
    this.drawBackground(width, height);

    // -- Instruction --
    this.add.text(width / 2, 25, 'Balance the scale!', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '14px',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5).setDepth(10);

    // -- Generate puzzle --
    this.generatePuzzle();

    // -- Draw scale --
    this.drawScale();

    // -- Draw available weights tray --
    this.drawWeightTray();

    // -- Weight sum labels on pans --
    this.leftWeightText = this.add.text(LEFT_PAN_X, PAN_Y + 30, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '11px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5).setDepth(10);

    this.rightWeightText = this.add.text(RIGHT_PAN_X, PAN_Y + 30, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '11px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5).setDepth(10);

    // -- Drag handling --
    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);

    // -- Keyboard navigation --
    this.weightFocusRing = this.add.graphics().setDepth(20);
    this.input.keyboard!.on('keydown', this.onWeightKeyDown, this);

    // -- Buttons --
    this.createButton(width / 2 + 60, H - 45, 'Check Balance', '#44bb44', () => this.checkAnswer(), '[C]');
    this.createButton(80, H - 45, 'Back', '#aa4444', () => this.exitScene(false), '[Esc]');

    // -- Feedback --
    this.feedbackText = this.add.text(width / 2, H - 100, '', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(20).setAlpha(0);

    this.updatePanLabels();
    this.animateScaleTilt();

    // Initial weight focus
    if (this.weights.length > 0) {
      this.updateWeightFocus();
    }
  }

  // ------------------------------------------------------------------
  // Puzzle generation
  // ------------------------------------------------------------------

  private generatePuzzle(): void {
    const tier = this.initData.tier;

    if (tier <= 2) {
      // Tier 1-2: one side has a fixed target, player fills the other side
      this.targetSide = 'left';
      const maxVal = tier === 1 ? 10 : 20;
      this.targetWeight = Phaser.Math.Between(3, maxVal);

      // Place the target weight on the left pan as a fixed display
      this.leftPanWeights = []; // will be shown as a single number

      // Provide available weights
      this.createAvailableWeights(tier);
    } else if (tier === 3) {
      // Both sides: player must balance both
      this.targetSide = 'left';
      this.targetWeight = Phaser.Math.Between(5, 25);
      this.createAvailableWeights(tier);
    } else {
      // Tier 4-5: mystery bags
      this.targetSide = 'left';
      this.targetWeight = Phaser.Math.Between(8, 30);
      this.createAvailableWeights(tier);
    }
  }

  private createAvailableWeights(tier: number): void {
    const pool: number[] = [];
    const mysteryCount = tier >= 5 ? 2 : tier >= 4 ? 1 : 0;

    if (tier <= 1) {
      // Simple weights: 1, 2, 3, 5
      pool.push(1, 1, 2, 2, 3, 5);
    } else if (tier === 2) {
      pool.push(1, 2, 3, 5, 5, 10);
    } else if (tier === 3) {
      pool.push(1, 2, 3, 5, 5, 10, 10);
    } else {
      pool.push(1, 2, 3, 5, 10, 10, 20);
    }

    // Find a valid combination that sums to targetWeight
    // Pick weights from pool that can sum to target
    const chosen = this.findWeightCombination(pool, this.targetWeight, MAX_WEIGHTS_PER_PAN);

    // If mystery bags: replace some chosen weights with mystery
    const availableValues: Array<{ value: number; isMystery: boolean; mysteryActual?: number }> = [];

    for (let i = 0; i < chosen.length; i++) {
      if (i < mysteryCount) {
        availableValues.push({ value: 0, isMystery: true, mysteryActual: chosen[i] });
      } else {
        availableValues.push({ value: chosen[i], isMystery: false });
      }
    }

    // Add some distractors
    const distractors = Phaser.Utils.Array.Shuffle([...pool]).slice(0, 3);
    for (const d of distractors) {
      if (availableValues.length < 8) {
        availableValues.push({ value: d, isMystery: false });
      }
    }

    // Shuffle
    Phaser.Utils.Array.Shuffle(availableValues);

    // Create weight sprites
    const startX = 120;
    const spacing = 85;
    for (let i = 0; i < availableValues.length; i++) {
      const av = availableValues[i];
      const x = startX + (i % 7) * spacing;
      const y = WEIGHT_TRAY_Y + Math.floor(i / 7) * 55;
      this.createWeightSprite(x, y, av.value, av.isMystery, av.mysteryActual);
    }
  }

  private findWeightCombination(pool: number[], target: number, maxCount: number): number[] {
    // Greedy approach with backtracking
    const sorted = [...pool].sort((a, b) => b - a);

    const tryCombo = (remaining: number, startIdx: number, chosen: number[]): number[] | null => {
      if (remaining === 0) return chosen;
      if (chosen.length >= maxCount) return null;
      if (remaining < 0) return null;

      for (let i = startIdx; i < sorted.length; i++) {
        if (sorted[i] <= remaining) {
          const result = tryCombo(remaining - sorted[i], i + 1, [...chosen, sorted[i]]);
          if (result) return result;
        }
      }
      return null;
    };

    const result = tryCombo(target, 0, []);
    if (result) return result;

    // Fallback: just pick values close to target
    const fallback: number[] = [];
    let rem = target;
    for (const v of sorted) {
      if (rem <= 0 || fallback.length >= maxCount) break;
      if (v <= rem) {
        fallback.push(v);
        rem -= v;
      }
    }
    // If there is remainder, add it as a single weight
    if (rem > 0) {
      if (fallback.length < maxCount) {
        fallback.push(rem);
      } else {
        fallback[fallback.length - 1] += rem;
      }
    }
    return fallback;
  }

  // ------------------------------------------------------------------
  // Drawing
  // ------------------------------------------------------------------

  private drawBackground(w: number, h: number): void {
    const bg = this.add.graphics();
    // Golden chamber gradient feel
    bg.fillStyle(BG_COLOR, 1);
    bg.fillRect(0, 0, w, h);

    // Gold accent columns
    bg.fillStyle(GOLD_ACCENT, 0.1);
    bg.fillRect(0, 0, 40, h);
    bg.fillRect(w - 40, 0, 40, h);

    // Floor
    bg.fillStyle(0x5a4a1a, 0.8);
    bg.fillRect(0, h - 60, w, 60);

    // Gold trim
    bg.fillStyle(GOLD_ACCENT, 0.3);
    bg.fillRect(0, h - 62, w, 3);

    // Gold flecks
    const flecks = this.add.graphics();
    flecks.fillStyle(GOLD_ACCENT, 0.15);
    for (let i = 0; i < 40; i++) {
      flecks.fillCircle(Phaser.Math.Between(0, w), Phaser.Math.Between(0, h), Phaser.Math.Between(1, 3));
    }
  }

  private drawScale(): void {
    this.scaleGraphics = this.add.graphics().setDepth(5);
    this.beamGraphics = this.add.graphics().setDepth(6);

    const g = this.scaleGraphics;

    // Fulcrum base
    g.fillStyle(0x888866, 1);
    g.fillTriangle(
      SCALE_FULCRUM_X - 30, SCALE_FULCRUM_Y + 100,
      SCALE_FULCRUM_X + 30, SCALE_FULCRUM_Y + 100,
      SCALE_FULCRUM_X, SCALE_FULCRUM_Y,
    );

    // Fulcrum top
    g.fillStyle(GOLD_ACCENT, 1);
    g.fillCircle(SCALE_FULCRUM_X, SCALE_FULCRUM_Y, 8);

    // Target weight display (on left pan)
    const targetLabel = this.add.text(LEFT_PAN_X, PAN_Y - 50, `${this.targetWeight}`, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '20px',
      color: '#FFD700',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(10);

    this.add.text(LEFT_PAN_X, PAN_Y - 75, 'Target', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#ccaa44',
    }).setOrigin(0.5).setDepth(10);

    this.add.text(RIGHT_PAN_X, PAN_Y - 75, 'Your weights', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#ccaa44',
    }).setOrigin(0.5).setDepth(10);

    // Draw pans and beam
    this.redrawBeam();
  }

  private redrawBeam(): void {
    const g = this.beamGraphics;
    g.clear();

    const tiltRad = Phaser.Math.DegToRad(this.currentTilt);

    // Beam
    const leftEndX = SCALE_FULCRUM_X - Math.cos(tiltRad) * BEAM_HALF_WIDTH;
    const leftEndY = SCALE_FULCRUM_Y - Math.sin(tiltRad) * BEAM_HALF_WIDTH;
    const rightEndX = SCALE_FULCRUM_X + Math.cos(tiltRad) * BEAM_HALF_WIDTH;
    const rightEndY = SCALE_FULCRUM_Y + Math.sin(tiltRad) * BEAM_HALF_WIDTH;

    g.lineStyle(6, 0x886644, 1);
    g.beginPath();
    g.moveTo(leftEndX, leftEndY);
    g.lineTo(rightEndX, rightEndY);
    g.strokePath();

    // Chains (vertical lines from beam ends to pans)
    const chainLen = 60;
    g.lineStyle(2, 0xaaaaaa, 0.7);

    // Left chain
    g.beginPath();
    g.moveTo(leftEndX, leftEndY);
    g.lineTo(leftEndX, leftEndY + chainLen);
    g.strokePath();

    // Right chain
    g.beginPath();
    g.moveTo(rightEndX, rightEndY);
    g.lineTo(rightEndX, rightEndY + chainLen);
    g.strokePath();

    // Left pan (tray)
    g.fillStyle(0x997744, 1);
    g.fillRoundedRect(
      leftEndX - TRAY_WIDTH / 2,
      leftEndY + chainLen,
      TRAY_WIDTH,
      TRAY_HEIGHT,
      3,
    );

    // Right pan (tray)
    g.fillStyle(0x997744, 1);
    g.fillRoundedRect(
      rightEndX - TRAY_WIDTH / 2,
      rightEndY + chainLen,
      TRAY_WIDTH,
      TRAY_HEIGHT,
      3,
    );
  }

  private drawWeightTray(): void {
    const g = this.add.graphics();
    g.fillStyle(0x554422, 0.7);
    g.fillRoundedRect(40, WEIGHT_TRAY_Y - 30, W - 80, 100, 8);
    g.lineStyle(2, GOLD_ACCENT, 0.4);
    g.strokeRoundedRect(40, WEIGHT_TRAY_Y - 30, W - 80, 100, 8);

    this.add.text(W / 2, WEIGHT_TRAY_Y - 40, '←→ Select   Enter Place   C Check   Esc Back', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#ccaa44',
    }).setOrigin(0.5).setDepth(10);
  }

  private createWeightSprite(
    x: number,
    y: number,
    value: number,
    isMystery: boolean,
    mysteryActual?: number,
  ): void {
    const container = this.add.container(x, y).setDepth(15);
    const size = 32;

    const color = isMystery ? 0xaa44ff : (WEIGHT_COLORS[value] ?? 0xcccccc);
    const rect = this.add.graphics();
    rect.fillStyle(color, 1);
    rect.fillRoundedRect(-size / 2, -size / 2, size, size, 4);
    rect.lineStyle(2, 0xffffff, 0.5);
    rect.strokeRoundedRect(-size / 2, -size / 2, size, size, 4);
    container.add(rect);

    const label = isMystery ? '?' : String(value);
    const text = this.add.text(0, 0, label, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '12px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 2,
    }).setOrigin(0.5);
    container.add(text);

    const weight: WeightBlock = {
      value: isMystery ? (mysteryActual ?? 0) : value,
      isMystery,
      mysteryActual,
      sprite: container,
      onPan: null,
    };

    this.weights.push(weight);
  }

  // ------------------------------------------------------------------
  // Keyboard navigation
  // ------------------------------------------------------------------

  private onWeightKeyDown(event: KeyboardEvent): void {
    if (this.completed || this.draggedWeight) return;

    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        this.selectedWeightIndex = Math.max(0, this.selectedWeightIndex - 1);
        this.updateWeightFocus();
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.selectedWeightIndex = Math.min(this.weights.length - 1, this.selectedWeightIndex + 1);
        this.updateWeightFocus();
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (this.weights.length > 0) {
          this.toggleWeightOnPan(this.weights[this.selectedWeightIndex]);
        }
        break;
      case 'Escape':
        event.preventDefault();
        this.exitScene(false);
        break;
      case 'c':
      case 'C':
        event.preventDefault();
        this.checkAnswer();
        break;
    }
  }

  private toggleWeightOnPan(w: WeightBlock): void {
    if (w.onPan === 'right') {
      // Remove from pan
      const idx = this.rightPanWeights.indexOf(w);
      if (idx >= 0) this.rightPanWeights.splice(idx, 1);
      w.onPan = null;
      // Snap back to tray
      this.tweens.add({
        targets: w.sprite,
        y: WEIGHT_TRAY_Y,
        duration: 200,
        ease: 'Back.easeOut',
      });
    } else {
      // Add to pan (if room)
      if (this.rightPanWeights.length >= MAX_WEIGHTS_PER_PAN) return;
      w.onPan = 'right';
      this.rightPanWeights.push(w);
      this.snapWeightToPan(w, 'right');
    }
    this.updatePanLabels();
    this.animateScaleTilt();
  }

  private updateWeightFocus(): void {
    this.weightFocusRing.clear();
    if (this.weights.length === 0) return;
    const w = this.weights[this.selectedWeightIndex];
    if (w) {
      this.weightFocusRing.lineStyle(3, 0xffd700, 1);
      this.weightFocusRing.strokeRoundedRect(
        w.sprite.x - 20, w.sprite.y - 20, 40, 40, 6,
      );
    }
  }

  // ------------------------------------------------------------------
  // Pointer / drag handling
  // ------------------------------------------------------------------

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.completed) return;

    // Find closest weight to pointer
    let closestWeight: WeightBlock | null = null;
    let closestDist = 30; // max grab distance

    for (const w of this.weights) {
      const dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, w.sprite.x, w.sprite.y);
      if (dist < closestDist) {
        closestDist = dist;
        closestWeight = w;
      }
    }

    if (closestWeight) {
      this.draggedWeight = closestWeight;
      this.dragOffsetX = closestWeight.sprite.x - pointer.x;
      this.dragOffsetY = closestWeight.sprite.y - pointer.y;
      closestWeight.sprite.setDepth(50);

      // Remove from pan if it was on one
      if (closestWeight.onPan === 'right') {
        const idx = this.rightPanWeights.indexOf(closestWeight);
        if (idx >= 0) this.rightPanWeights.splice(idx, 1);
        closestWeight.onPan = null;
        this.updatePanLabels();
        this.animateScaleTilt();
      }
    }
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.draggedWeight) return;
    this.draggedWeight.sprite.x = pointer.x + this.dragOffsetX;
    this.draggedWeight.sprite.y = pointer.y + this.dragOffsetY;
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.draggedWeight) return;
    const w = this.draggedWeight;
    this.draggedWeight = null;
    w.sprite.setDepth(15);

    // Check if dropped on the right pan area
    const rightPanBounds = {
      x: RIGHT_PAN_X - TRAY_WIDTH / 2 - 20,
      y: PAN_Y - 60,
      w: TRAY_WIDTH + 40,
      h: 100,
    };

    if (
      w.sprite.x > rightPanBounds.x &&
      w.sprite.x < rightPanBounds.x + rightPanBounds.w &&
      w.sprite.y > rightPanBounds.y &&
      w.sprite.y < rightPanBounds.y + rightPanBounds.h &&
      this.rightPanWeights.length < MAX_WEIGHTS_PER_PAN
    ) {
      // Place on right pan
      w.onPan = 'right';
      this.rightPanWeights.push(w);
      this.snapWeightToPan(w, 'right');
    } else {
      // Return to tray area
      w.onPan = null;
      // snap back to tray
      this.tweens.add({
        targets: w.sprite,
        y: WEIGHT_TRAY_Y,
        duration: 200,
        ease: 'Back.easeOut',
      });
    }

    this.updatePanLabels();
    this.animateScaleTilt();
  }

  private snapWeightToPan(w: WeightBlock, side: 'left' | 'right'): void {
    const panX = side === 'left' ? LEFT_PAN_X : RIGHT_PAN_X;
    const panWeights = side === 'left' ? this.leftPanWeights : this.rightPanWeights;
    const idx = panWeights.indexOf(w);
    const offsetX = (idx - (panWeights.length - 1) / 2) * 36;

    this.tweens.add({
      targets: w.sprite,
      x: panX + offsetX,
      y: PAN_Y - 20,
      duration: 200,
      ease: 'Back.easeOut',
    });
  }

  // ------------------------------------------------------------------
  // Pan logic
  // ------------------------------------------------------------------

  private getLeftPanTotal(): number {
    return this.targetWeight;
  }

  private getRightPanTotal(): number {
    let total = 0;
    for (const w of this.rightPanWeights) {
      total += w.value;
    }
    return total;
  }

  private updatePanLabels(): void {
    const leftTotal = this.getLeftPanTotal();
    const rightTotal = this.getRightPanTotal();
    this.leftWeightText.setText(`= ${leftTotal}`);

    // For mystery weights show '?' contribution
    const hasMystery = this.rightPanWeights.some((w) => w.isMystery);
    if (hasMystery) {
      const knownTotal = this.rightPanWeights
        .filter((w) => !w.isMystery)
        .reduce((s, w) => s + w.value, 0);
      this.rightWeightText.setText(`= ${knownTotal} + ?`);
    } else {
      this.rightWeightText.setText(rightTotal > 0 ? `= ${rightTotal}` : '');
    }
  }

  private animateScaleTilt(): void {
    const leftTotal = this.getLeftPanTotal();
    const rightTotal = this.getRightPanTotal();
    const diff = rightTotal - leftTotal;

    // Tilt: max +/- 15 degrees
    let targetTilt = 0;
    if (diff !== 0) {
      targetTilt = Phaser.Math.Clamp(diff * 2, -15, 15);
    }

    this.tweens.add({
      targets: this,
      currentTilt: targetTilt,
      duration: 400,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        this.redrawBeam();
      },
    });
  }

  // ------------------------------------------------------------------
  // Answer checking
  // ------------------------------------------------------------------

  private checkAnswer(): void {
    if (this.completed) return;
    if (this.rightPanWeights.length === 0) {
      this.showFeedback('Place some weights on the right pan!', '#ffaa44');
      return;
    }

    const leftTotal = this.getLeftPanTotal();
    const rightTotal = this.getRightPanTotal();
    const correct = leftTotal === rightTotal;

    if (correct) {
      this.completed = true;
      this.showFeedback('Correct! +1 tool', '#44ff44');
      this.playCorrectAnimation();
      this.addManagedTimer({
        delay: 1800,
        callback: () => this.exitScene(true),
      });
    } else {
      const hint = rightTotal < leftTotal ? 'Too light! Add more weight.' : 'Too heavy! Try different weights.';
      this.showFeedback(`Not balanced. ${hint}`, '#ff6644');
      // Shake the scale
      this.tweens.add({
        targets: this.beamGraphics,
        x: this.beamGraphics.x - 4,
        duration: 50,
        yoyo: true,
        repeat: 4,
      });
    }
  }

  // ------------------------------------------------------------------
  // Feedback & animations
  // ------------------------------------------------------------------

  private showFeedback(msg: string, color: string): void {
    this.feedbackText.setText(msg).setColor(color).setAlpha(1);
    this.tweens.add({
      targets: this.feedbackText,
      alpha: 0,
      delay: 2500,
      duration: 500,
    });
  }

  private playCorrectAnimation(): void {
    // Gold sparkles
    for (let i = 0; i < 25; i++) {
      const sx = Phaser.Math.Between(100, W - 100);
      const sy = Phaser.Math.Between(100, 400);

      const sparkle = this.add.text(sx, sy, '*', {
        fontSize: `${Phaser.Math.Between(14, 28)}px`,
        color: Phaser.Math.RND.pick(['#FFD700', '#ffaa00', '#ffffff', '#ffee88']),
      }).setOrigin(0.5).setDepth(30);

      this.tweens.add({
        targets: sparkle,
        y: sy - Phaser.Math.Between(30, 80),
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(600, 1200),
        delay: Phaser.Math.Between(0, 500),
        onComplete: () => sparkle.destroy(),
      });
    }

    // Flash the whole scene gold
    const flash = this.add.graphics().setDepth(25);
    flash.fillStyle(GOLD_ACCENT, 0.25);
    flash.fillRect(0, 0, W, H);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 1000,
      onComplete: () => flash.destroy(),
    });

    // Balance the scale visually
    this.tweens.add({
      targets: this,
      currentTilt: 0,
      duration: 600,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        this.redrawBeam();
      },
    });
  }

  // ------------------------------------------------------------------
  // UI helpers
  // ------------------------------------------------------------------

  private createButton(x: number, y: number, label: string, bgColor: string, callback: () => void, keyHint?: string): void {
    const bg = this.add.graphics().setDepth(10);
    const bw = Math.max(120, label.length * 11);
    const bh = 34;
    bg.fillStyle(Phaser.Display.Color.HexStringToColor(bgColor).color, 1);
    bg.fillRoundedRect(x - bw / 2, y - bh / 2, bw, bh, 6);
    bg.lineStyle(2, 0xffffff, 0.5);
    bg.strokeRoundedRect(x - bw / 2, y - bh / 2, bw, bh, 6);

    const text = this.add.text(x, y, label, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '11px',
      color: '#ffffff',
    }).setOrigin(0.5).setDepth(11);

    const zone = this.add.zone(x, y, bw, bh).setDepth(12).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', callback);
    zone.on('pointerover', () => text.setColor('#FFD700'));
    zone.on('pointerout', () => text.setColor('#ffffff'));

    if (keyHint) {
      this.add.text(x, y + bh / 2 + 8, keyHint, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: '#aaaaaa',
      }).setOrigin(0.5).setDepth(10);
    }
  }

  // ------------------------------------------------------------------
  // Exit
  // ------------------------------------------------------------------

  private exitScene(correct: boolean): void {
    this.initData.onComplete(correct);
    this.scene.stop();
  }

  shutdown(): void {
    this.input.off('pointerdown', this.onPointerDown, this);
    this.input.off('pointermove', this.onPointerMove, this);
    this.input.off('pointerup', this.onPointerUp, this);
    this.input.keyboard?.off('keydown', this.onWeightKeyDown, this);
    super.shutdown();
  }
}
