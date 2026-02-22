import Phaser from 'phaser';

// ---- Types ------------------------------------------------------------------

export interface SnowbullyConfig {
  scene: Phaser.Scene;
  x: number;
  y: number;
  speed?: number;
}

// ---- Constants --------------------------------------------------------------

const BULLY_WIDTH = 28;
const BULLY_HEIGHT = 20;
const DEFAULT_SPEED = 140;
const TRAPPED_DURATION_MS = 5000;
const BOB_AMPLITUDE = 4;
const BOB_FREQUENCY = 0.004; // radians per ms

// ---- Snowbully Entity -------------------------------------------------------

export class Snowbully extends Phaser.Physics.Arcade.Sprite {
  private trapped = false;
  private trappedTimer?: Phaser.Time.TimerEvent;

  // Patrol
  private patrolPoints: Array<{ x: number; y: number }> = [];
  private patrolIndex = 0;
  private patrolDirection = 1;
  private speed: number;

  // Visual sprites (body + wings)
  private bodySprite: Phaser.GameObjects.Sprite;
  private leftWing: Phaser.GameObjects.Sprite;
  private rightWing: Phaser.GameObjects.Sprite;

  // Bob animation
  private baseY = 0;
  private elapsed = 0;

  constructor(config: SnowbullyConfig) {
    super(config.scene, config.x, config.y, '__DEFAULT');
    this.setVisible(false);

    this.speed = config.speed ?? DEFAULT_SPEED;
    this.baseY = config.y;

    // Add to scene + physics
    config.scene.add.existing(this);
    config.scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(BULLY_WIDTH, BULLY_HEIGHT);
    body.setAllowGravity(false);
    body.setImmovable(true);

    // Visual sprites using generated textures
    this.bodySprite = config.scene.add.sprite(config.x, config.y, 'snowbully-body');
    this.bodySprite.setDepth(9);

    this.leftWing = config.scene.add.sprite(
      config.x - BULLY_WIDTH / 2 - 6,
      config.y - 4,
      'snowbully-wing',
    );
    this.leftWing.setDepth(8);

    this.rightWing = config.scene.add.sprite(
      config.x + BULLY_WIDTH / 2 + 6,
      config.y - 4,
      'snowbully-wing',
    );
    this.rightWing.setFlipX(true);
    this.rightWing.setDepth(8);
  }

  // ---------- Phaser lifecycle -----------------------------------------------

  preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);

    if (this.trapped) return;

    this.elapsed += delta;
    this.updatePatrol();
    this.applyBob();
    this.syncPlaceholder();
  }

  destroy(fromScene?: boolean): void {
    this.bodySprite?.destroy();
    this.leftWing?.destroy();
    this.rightWing?.destroy();
    this.trappedTimer?.destroy();
    super.destroy(fromScene);
  }

  // ---------- Public API -----------------------------------------------------

  isTrapped(): boolean {
    return this.trapped;
  }

  /**
   * Set the horizontal patrol path. Snowbullies fly back and forth.
   */
  setPatrolPath(points: Array<{ x: number; y: number }>): void {
    if (points.length < 2) return;
    this.patrolPoints = points;
    this.patrolIndex = 0;
    this.patrolDirection = 1;
    this.baseY = points[0].y;
  }

  /**
   * Set speed (increases with rank).
   */
  setSpeed(speed: number): void {
    this.speed = speed;
  }

  /**
   * Trap the snowbully with a net. It disappears temporarily
   * and respawns after TRAPPED_DURATION_MS.
   */
  trap(): void {
    if (this.trapped) return;

    this.trapped = true;

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    body.setEnable(false);

    // Hide visuals
    this.bodySprite.setVisible(false);
    this.leftWing.setVisible(false);
    this.rightWing.setVisible(false);

    // Ice crystal trap effect
    const cx = this.x;
    const cy = this.y;
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const dist = 30;
      const crystal = this.scene.add.sprite(
        cx + Math.cos(angle) * dist,
        cy + Math.sin(angle) * dist,
        'ice-crystal-particle',
      );
      crystal.setDepth(10);
      // Converge inward then shatter outward
      this.scene.tweens.add({
        targets: crystal,
        x: cx,
        y: cy,
        duration: 200,
        ease: 'Power2',
        onComplete: () => {
          this.scene.tweens.add({
            targets: crystal,
            x: cx + Math.cos(angle) * 50,
            y: cy + Math.sin(angle) * 50,
            alpha: 0,
            angle: 360,
            duration: 400,
            onComplete: () => crystal.destroy(),
          });
        },
      });
    }

    // Respawn after delay
    this.trappedTimer = this.scene.time.delayedCall(TRAPPED_DURATION_MS, () => {
      this.respawn();
    });
  }

  /**
   * Returns the coin damage dealt to the player on collision.
   */
  getDamage(): number {
    return 5;
  }

  // ---------- Private: respawn -----------------------------------------------

  private respawn(): void {
    this.trapped = false;

    // Reposition at start of patrol
    if (this.patrolPoints.length > 0) {
      const start = this.patrolPoints[0];
      this.setPosition(start.x, start.y);
      this.baseY = start.y;
      this.patrolIndex = 0;
      this.patrolDirection = 1;
    }

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setEnable(true);

    this.bodySprite.setVisible(true);
    this.leftWing.setVisible(true);
    this.rightWing.setVisible(true);
    this.bodySprite.setAlpha(1);
    this.leftWing.setAlpha(1);
    this.rightWing.setAlpha(1);
  }

  // ---------- Private: patrol ------------------------------------------------

  private updatePatrol(): void {
    if (this.patrolPoints.length < 2) return;

    const target = this.patrolPoints[this.patrolIndex];
    const dx = target.x - this.x;

    if (Math.abs(dx) < 6) {
      // Reached waypoint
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

    const dir = dx > 0 ? 1 : -1;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(dir * this.speed);
  }

  // ---------- Private: bobbing animation -------------------------------------

  private applyBob(): void {
    const bobOffset = Math.sin(this.elapsed * BOB_FREQUENCY) * BOB_AMPLITUDE;
    this.setY(this.baseY + bobOffset);
  }

  // ---------- Private: sync placeholder --------------------------------------

  private syncPlaceholder(): void {
    this.bodySprite.setPosition(this.x, this.y);
    this.leftWing.setPosition(this.x - BULLY_WIDTH / 2 - 6, this.y - 4);
    this.rightWing.setPosition(this.x + BULLY_WIDTH / 2 + 6, this.y - 4);

    // Wing flapping animation (alternate Y offset)
    const wingFlap = Math.sin(this.elapsed * 0.01) * 3;
    this.leftWing.setY(this.y - 4 + wingFlap);
    this.rightWing.setY(this.y - 4 - wingFlap);
  }
}
