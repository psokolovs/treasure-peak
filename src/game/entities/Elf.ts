import Phaser from 'phaser';

// ---- Types ------------------------------------------------------------------

export type FriendlyElfType = 'plain' | 'scroll' | 'goldenScroll';

export interface ElfConfig {
  scene: Phaser.Scene;
  x: number;
  y: number;
  elfType: FriendlyElfType;
  scrollSkill?: string;
}

// ---- Constants --------------------------------------------------------------

const ELF_WIDTH = 16;
const ELF_HEIGHT = 24;
const PATROL_SPEED = 60;

const SHEET_MAP: Record<FriendlyElfType, string> = {
  plain: 'elf-plain-sheet',
  scroll: 'elf-scroll-sheet',
  goldenScroll: 'elf-golden-sheet',
};

const ANIM_PREFIX: Record<FriendlyElfType, string> = {
  plain: 'elf-plain',
  scroll: 'elf-scroll',
  goldenScroll: 'elf-golden',
};

// ---- Elf Entity -------------------------------------------------------------

export class Elf extends Phaser.Physics.Arcade.Sprite {
  private elfType: FriendlyElfType;
  private _scrollSkill: string | undefined;
  private captured = false;

  // Patrol
  private patrolPoints: Array<{ x: number; y: number }> = [];
  private patrolIndex = 0;
  private patrolDirection = 1; // 1 = forward through points, -1 = backward
  private patrolSpeed = PATROL_SPEED;

  // Visual sprite
  private visualSprite: Phaser.GameObjects.Sprite;

  constructor(config: ElfConfig) {
    super(config.scene, config.x, config.y, '__DEFAULT');
    this.setVisible(false);

    this.elfType = config.elfType;
    this._scrollSkill = config.scrollSkill;

    // Add to scene + physics
    config.scene.add.existing(this);
    config.scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(ELF_WIDTH, ELF_HEIGHT);
    body.setAllowGravity(false);
    body.setImmovable(true);

    // Animated sprite
    const sheetKey = SHEET_MAP[this.elfType];
    this.visualSprite = config.scene.add.sprite(config.x, config.y, sheetKey, 0);
    this.visualSprite.setDepth(8);
    this.visualSprite.play(`${ANIM_PREFIX[this.elfType]}-idle`, true);
  }

  // ---------- Phaser lifecycle -----------------------------------------------

  preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);

    if (this.captured) return;

    this.updatePatrol(delta);
    this.syncPlaceholder();
  }

  destroy(fromScene?: boolean): void {
    this.visualSprite?.destroy();
    super.destroy(fromScene);
  }

  // ---------- Public API -----------------------------------------------------

  getType(): FriendlyElfType {
    return this.elfType;
  }

  get scrollSkill(): string | undefined {
    return this._scrollSkill;
  }

  isCaptured(): boolean {
    return this.captured;
  }

  /**
   * Set the patrol path. The elf will walk back and forth between these points.
   * Expects at least two points.
   */
  setPatrolPath(points: Array<{ x: number; y: number }>): void {
    if (points.length < 2) return;
    this.patrolPoints = points;
    this.patrolIndex = 0;
    this.patrolDirection = 1;
  }

  /**
   * Called when the elf is hit by a net projectile.
   * Returns the type so the caller can trigger the appropriate reward.
   */
  capture(): FriendlyElfType {
    if (this.captured) return this.elfType;

    this.captured = true;

    // Stop movement
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);

    // Visual feedback: flash and fade out
    this.scene.tweens.add({
      targets: this.visualSprite,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 1.5,
      duration: 400,
      ease: 'Power2',
      onComplete: () => {
        this.destroy();
      },
    });

    return this.elfType;
  }

  // ---------- Private: patrol ------------------------------------------------

  private updatePatrol(delta: number): void {
    if (this.patrolPoints.length < 2) return;

    const target = this.patrolPoints[this.patrolIndex];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 4) {
      // Reached waypoint - advance
      this.patrolIndex += this.patrolDirection;
      if (this.patrolIndex >= this.patrolPoints.length) {
        this.patrolDirection = -1;
        this.patrolIndex = this.patrolPoints.length - 2;
      } else if (this.patrolIndex < 0) {
        this.patrolDirection = 1;
        this.patrolIndex = 1;
      }
      return;
    }

    // Move toward target
    const body = this.body as Phaser.Physics.Arcade.Body;
    const angle = Math.atan2(dy, dx);
    body.setVelocity(
      Math.cos(angle) * this.patrolSpeed,
      Math.sin(angle) * this.patrolSpeed,
    );

    // Flip based on horizontal direction and play walk animation
    const prefix = ANIM_PREFIX[this.elfType];
    if (dx < 0) {
      this.visualSprite.setFlipX(true);
    } else if (dx > 0) {
      this.visualSprite.setFlipX(false);
    }

    const walkKey = `${prefix}-walk`;
    if (this.visualSprite.anims.currentAnim?.key !== walkKey) {
      this.visualSprite.play(walkKey, true);
    }
  }

  // ---------- Private: sync placeholder --------------------------------------

  private syncPlaceholder(): void {
    this.visualSprite.setPosition(this.x, this.y);
  }
}
