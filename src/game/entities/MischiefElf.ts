import Phaser from 'phaser';

// ---- Types ------------------------------------------------------------------

export interface MischiefElfConfig {
  scene: Phaser.Scene;
  x: number;
  y: number;
  speed?: number;
}

// ---- Constants --------------------------------------------------------------

const ELF_WIDTH = 16;
const ELF_HEIGHT = 24;
const DEFAULT_SPEED = 70;

const DUST_SPEED = 180;
const DUST_SIZE = 8;
const DUST_LIFETIME_MS = 2000;
const THROW_INTERVAL_MS = 3000;
const THROW_RANGE = 250; // only throw if player is within range

const CAPTURE_REWARD = 2; // coins earned on capture

// ---- MischiefElf Entity -----------------------------------------------------

export class MischiefElf extends Phaser.Physics.Arcade.Sprite {
  private captured = false;
  private speed: number;

  // Patrol
  private patrolPoints: Array<{ x: number; y: number }> = [];
  private patrolIndex = 0;
  private patrolDirection = 1;

  // Targeting
  private targetPlayer: Phaser.Physics.Arcade.Sprite | null = null;
  private throwTimer?: Phaser.Time.TimerEvent;

  // Dust projectiles (managed by the scene for collisions)
  dustProjectiles!: Phaser.Physics.Arcade.Group;

  // Visual sprite
  private visualSprite: Phaser.GameObjects.Sprite;

  constructor(config: MischiefElfConfig) {
    super(config.scene, config.x, config.y, '__DEFAULT');
    this.setVisible(false);

    this.speed = config.speed ?? DEFAULT_SPEED;

    // Add to scene + physics
    config.scene.add.existing(this);
    config.scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(ELF_WIDTH, ELF_HEIGHT);
    body.setAllowGravity(false);
    body.setImmovable(true);

    // Animated sprite
    this.visualSprite = config.scene.add.sprite(config.x, config.y, 'mischief-sheet', 0);
    this.visualSprite.setDepth(8);
    this.visualSprite.play('mischief-idle', true);

    // Dust projectile group
    this.dustProjectiles = config.scene.physics.add.group({
      defaultKey: '__DEFAULT',
      maxSize: 10,
      runChildUpdate: true,
    });

    // Periodic dust throwing
    this.throwTimer = config.scene.time.addEvent({
      delay: THROW_INTERVAL_MS,
      callback: () => this.attemptThrowDust(),
      loop: true,
    });
  }

  // ---------- Phaser lifecycle -----------------------------------------------

  preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);

    if (this.captured) return;

    this.updatePatrol();
    this.syncPlaceholder();
  }

  destroy(fromScene?: boolean): void {
    this.visualSprite?.destroy();
    this.throwTimer?.destroy();
    // Clean up any remaining dust projectiles
    this.dustProjectiles?.clear(true, true);
    super.destroy(fromScene);
  }

  // ---------- Public API -----------------------------------------------------

  isCaptured(): boolean {
    return this.captured;
  }

  /**
   * Set the patrol path. The mischief elf walks back and forth.
   */
  setPatrolPath(points: Array<{ x: number; y: number }>): void {
    if (points.length < 2) return;
    this.patrolPoints = points;
    this.patrolIndex = 0;
    this.patrolDirection = 1;
  }

  /**
   * Assign a target player for dust attacks.
   */
  setTarget(player: Phaser.Physics.Arcade.Sprite): void {
    this.targetPlayer = player;
  }

  /**
   * Set speed (increases with rank).
   */
  setSpeed(speed: number): void {
    this.speed = speed;
  }

  /**
   * Manually throw dust (can be called externally or by the timer).
   */
  throwDust(): void {
    if (this.captured || !this.targetPlayer) return;

    const dx = this.targetPlayer.x - this.x;
    const dy = this.targetPlayer.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 1) return;

    // Create dust projectile using sparkle texture
    const angle = Math.atan2(dy, dx);
    const dustSprite = this.scene.add.sprite(this.x, this.y, 'elf-dust-sparkle');
    dustSprite.setDepth(10);
    this.scene.physics.add.existing(dustSprite);

    const dustBody = (dustSprite as any).body as Phaser.Physics.Arcade.Body;
    dustBody.setVelocity(
      Math.cos(angle) * DUST_SPEED,
      Math.sin(angle) * DUST_SPEED,
    );
    dustBody.setAllowGravity(false);

    (dustSprite as any).isDust = true;
    this.dustProjectiles.add(dustSprite);

    // Sparkle tween
    this.scene.tweens.add({
      targets: dustSprite,
      alpha: { from: 1, to: 0.4 },
      scaleX: { from: 1, to: 0.5 },
      scaleY: { from: 1, to: 0.5 },
      angle: 360,
      duration: DUST_LIFETIME_MS,
      ease: 'Power1',
      onComplete: () => {
        dustSprite?.destroy();
      },
    });

    // Auto-destroy after lifetime
    this.scene.time.delayedCall(DUST_LIFETIME_MS, () => {
      dustSprite?.destroy();
    });

    // Visual feedback: elf flashes briefly
    this.scene.tweens.add({
      targets: this.visualSprite,
      tint: 0xFF88FF,
      duration: 100,
      yoyo: true,
      onComplete: () => this.visualSprite.clearTint(),
    });
  }

  /**
   * Capture the mischief elf with a net. Returns reward coin count.
   */
  capture(): number {
    if (this.captured) return 0;

    this.captured = true;
    this.throwTimer?.destroy();

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.setEnable(false);

    // Capture visual
    this.scene.tweens.add({
      targets: this.visualSprite,
      alpha: 0,
      scaleX: 0.3,
      scaleY: 0.3,
      duration: 350,
      ease: 'Back.easeIn',
      onComplete: () => {
        this.destroy();
      },
    });

    return CAPTURE_REWARD;
  }

  /**
   * Returns the coin damage dealt to the player when dust hits.
   */
  getDustDamage(): number {
    return 1;
  }

  /**
   * Returns the reward for capturing this elf.
   */
  getCaptureReward(): number {
    return CAPTURE_REWARD;
  }

  // ---------- Private: attempt throw -----------------------------------------

  private attemptThrowDust(): void {
    if (this.captured || !this.targetPlayer) return;

    const dx = this.targetPlayer.x - this.x;
    const dy = this.targetPlayer.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Only throw if player is within range
    if (dist <= THROW_RANGE) {
      this.throwDust();
    }
  }

  // ---------- Private: patrol ------------------------------------------------

  private updatePatrol(): void {
    if (this.patrolPoints.length < 2) return;

    const target = this.patrolPoints[this.patrolIndex];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 4) {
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

    const body = this.body as Phaser.Physics.Arcade.Body;
    const angle = Math.atan2(dy, dx);
    body.setVelocity(
      Math.cos(angle) * this.speed,
      Math.sin(angle) * this.speed,
    );

    // Flip based on direction and play walk animation
    if (dx < 0) {
      this.visualSprite.setFlipX(true);
    } else if (dx > 0) {
      this.visualSprite.setFlipX(false);
    }

    if (this.visualSprite.anims.currentAnim?.key !== 'mischief-walk') {
      this.visualSprite.play('mischief-walk', true);
    }
  }

  // ---------- Private: sync placeholder --------------------------------------

  private syncPlaceholder(): void {
    this.visualSprite.setPosition(this.x, this.y);
  }
}
