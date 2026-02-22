import Phaser from 'phaser';
import * as C from './palette';

// ---- Helper: shorthand for drawing pixels on a Graphics object ----

function px(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, color: number, alpha = 1): void {
  g.fillStyle(color, alpha);
  g.fillRect(x, y, w, h);
}

function circ(g: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number, color: number, alpha = 1): void {
  g.fillStyle(color, alpha);
  g.fillCircle(cx, cy, r);
}

// ---- Public API ----

export function createAll(scene: Phaser.Scene): void {
  createPlayerTextures(scene);
  createElfTextures(scene);
  createSnowbullyTextures(scene);
  createMischiefElfTextures(scene);
  createYetiTextures(scene);
  createVillainTextures(scene);
  createEnvironmentTextures(scene);
  createEffectTextures(scene);
  createPrizeTextures(scene);
  createAliasTextures(scene);
  createAnimations(scene);
}

// ============================================================
// PLAYER TEXTURES — 8 frames of 32x48
// ============================================================

function drawPlayerBase(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  // Hair
  px(g, ox + 10, oy + 2, 12, 6, C.HAIR_BROWN);
  px(g, ox + 9, oy + 4, 2, 4, C.HAIR_BROWN);
  px(g, ox + 22, oy + 4, 2, 4, C.HAIR_BROWN);

  // Head / face
  px(g, ox + 10, oy + 6, 12, 10, C.SKIN);
  px(g, ox + 10, oy + 6, 12, 2, C.SKIN_SHADOW); // forehead shadow under hair

  // Eyes
  px(g, ox + 12, oy + 10, 2, 2, C.YETI_EYE);
  px(g, ox + 18, oy + 10, 2, 2, C.YETI_EYE);
  // Eye shine
  px(g, ox + 12, oy + 10, 1, 1, C.YETI_EYE_WHITE);
  px(g, ox + 18, oy + 10, 1, 1, C.YETI_EYE_WHITE);

  // Mouth / smile
  px(g, ox + 14, oy + 14, 4, 1, C.MISCHIEF_RED);
}

function drawPlayerIdle(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  drawPlayerBase(g, ox, oy);

  // Jacket body
  px(g, ox + 8, oy + 16, 16, 16, C.JACKET_BLUE);
  px(g, ox + 15, oy + 16, 2, 16, C.ZIPPER_WHITE); // zipper
  // Jacket shadow/detail
  px(g, ox + 8, oy + 16, 2, 16, C.JACKET_BLUE_DARK);
  px(g, ox + 22, oy + 16, 2, 16, C.JACKET_BLUE_DARK);
  // Collar
  px(g, ox + 10, oy + 16, 12, 2, C.JACKET_BLUE_LIGHT);

  // Backpack (right side)
  px(g, ox + 23, oy + 18, 4, 10, C.BACKPACK);
  px(g, ox + 23, oy + 18, 4, 2, C.BACKPACK_DARK);

  // Arms (mittens at rest)
  px(g, ox + 5, oy + 20, 3, 8, C.JACKET_BLUE);
  px(g, ox + 24, oy + 20, 3, 8, C.JACKET_BLUE);
  // Mittens
  px(g, ox + 5, oy + 27, 3, 3, C.MITTEN_RED);
  px(g, ox + 24, oy + 27, 3, 3, C.MITTEN_RED);

  // Pants / legs
  px(g, ox + 10, oy + 32, 5, 8, C.PANTS_DARK);
  px(g, ox + 17, oy + 32, 5, 8, C.PANTS_DARK);
  // Leg highlight
  px(g, ox + 11, oy + 32, 2, 8, C.PANTS_DARK_LIGHT);
  px(g, ox + 18, oy + 32, 2, 8, C.PANTS_DARK_LIGHT);

  // Boots
  px(g, ox + 9, oy + 40, 7, 6, C.BOOT_BROWN);
  px(g, ox + 16, oy + 40, 7, 6, C.BOOT_BROWN);
  // Boot sole
  px(g, ox + 9, oy + 44, 7, 2, C.BOOT_SOLE);
  px(g, ox + 16, oy + 44, 7, 2, C.BOOT_SOLE);
  // Boot highlight
  px(g, ox + 10, oy + 40, 2, 4, C.BOOT_BROWN_LIGHT);
  px(g, ox + 17, oy + 40, 2, 4, C.BOOT_BROWN_LIGHT);
}

function drawPlayerWalk1(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  drawPlayerBase(g, ox, oy);

  // Jacket
  px(g, ox + 8, oy + 16, 16, 16, C.JACKET_BLUE);
  px(g, ox + 15, oy + 16, 2, 16, C.ZIPPER_WHITE);
  px(g, ox + 8, oy + 16, 2, 16, C.JACKET_BLUE_DARK);
  px(g, ox + 22, oy + 16, 2, 16, C.JACKET_BLUE_DARK);
  px(g, ox + 10, oy + 16, 12, 2, C.JACKET_BLUE_LIGHT);

  // Backpack
  px(g, ox + 23, oy + 18, 4, 10, C.BACKPACK);
  px(g, ox + 23, oy + 18, 4, 2, C.BACKPACK_DARK);

  // Arms swinging - left forward, right back
  px(g, ox + 4, oy + 18, 3, 10, C.JACKET_BLUE);
  px(g, ox + 25, oy + 22, 3, 8, C.JACKET_BLUE);
  px(g, ox + 4, oy + 27, 3, 3, C.MITTEN_RED);
  px(g, ox + 25, oy + 29, 3, 3, C.MITTEN_RED);

  // Legs - left forward, right back
  px(g, ox + 9, oy + 32, 5, 8, C.PANTS_DARK);   // left forward
  px(g, ox + 18, oy + 34, 5, 6, C.PANTS_DARK);   // right back

  // Boots
  px(g, ox + 8, oy + 40, 7, 6, C.BOOT_BROWN);
  px(g, ox + 17, oy + 40, 7, 6, C.BOOT_BROWN);
  px(g, ox + 8, oy + 44, 7, 2, C.BOOT_SOLE);
  px(g, ox + 17, oy + 44, 7, 2, C.BOOT_SOLE);
}

function drawPlayerWalk2(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  drawPlayerBase(g, ox, oy);

  // Jacket
  px(g, ox + 8, oy + 16, 16, 16, C.JACKET_BLUE);
  px(g, ox + 15, oy + 16, 2, 16, C.ZIPPER_WHITE);
  px(g, ox + 8, oy + 16, 2, 16, C.JACKET_BLUE_DARK);
  px(g, ox + 22, oy + 16, 2, 16, C.JACKET_BLUE_DARK);
  px(g, ox + 10, oy + 16, 12, 2, C.JACKET_BLUE_LIGHT);

  // Backpack
  px(g, ox + 23, oy + 18, 4, 10, C.BACKPACK);
  px(g, ox + 23, oy + 18, 4, 2, C.BACKPACK_DARK);

  // Arms swinging - right forward, left back
  px(g, ox + 25, oy + 18, 3, 10, C.JACKET_BLUE);
  px(g, ox + 4, oy + 22, 3, 8, C.JACKET_BLUE);
  px(g, ox + 25, oy + 27, 3, 3, C.MITTEN_RED);
  px(g, ox + 4, oy + 29, 3, 3, C.MITTEN_RED);

  // Legs - right forward, left back
  px(g, ox + 18, oy + 32, 5, 8, C.PANTS_DARK);
  px(g, ox + 9, oy + 34, 5, 6, C.PANTS_DARK);

  // Boots
  px(g, ox + 17, oy + 40, 7, 6, C.BOOT_BROWN);
  px(g, ox + 8, oy + 40, 7, 6, C.BOOT_BROWN);
  px(g, ox + 17, oy + 44, 7, 2, C.BOOT_SOLE);
  px(g, ox + 8, oy + 44, 7, 2, C.BOOT_SOLE);
}

function drawPlayerSkate(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  // Crouched pose - everything shifted down, body compressed
  // Hair
  px(g, ox + 10, oy + 14, 12, 6, C.HAIR_BROWN);
  px(g, ox + 9, oy + 16, 2, 4, C.HAIR_BROWN);
  px(g, ox + 22, oy + 16, 2, 4, C.HAIR_BROWN);
  // Face
  px(g, ox + 10, oy + 18, 12, 10, C.SKIN);
  px(g, ox + 12, oy + 22, 2, 2, C.YETI_EYE);
  px(g, ox + 18, oy + 22, 2, 2, C.YETI_EYE);
  px(g, ox + 12, oy + 22, 1, 1, C.YETI_EYE_WHITE);
  px(g, ox + 18, oy + 22, 1, 1, C.YETI_EYE_WHITE);
  px(g, ox + 14, oy + 26, 4, 1, C.MISCHIEF_RED);

  // Jacket (compressed)
  px(g, ox + 6, oy + 28, 20, 8, C.JACKET_BLUE);
  px(g, ox + 15, oy + 28, 2, 8, C.ZIPPER_WHITE);
  px(g, ox + 10, oy + 28, 12, 2, C.JACKET_BLUE_LIGHT);

  // Arms out to sides
  px(g, ox + 2, oy + 28, 4, 6, C.JACKET_BLUE);
  px(g, ox + 26, oy + 28, 4, 6, C.JACKET_BLUE);
  px(g, ox + 1, oy + 32, 3, 3, C.MITTEN_RED);
  px(g, ox + 28, oy + 32, 3, 3, C.MITTEN_RED);

  // Legs bent
  px(g, ox + 8, oy + 36, 16, 4, C.PANTS_DARK);

  // Boots splayed
  px(g, ox + 6, oy + 40, 8, 6, C.BOOT_BROWN);
  px(g, ox + 18, oy + 40, 8, 6, C.BOOT_BROWN);
  px(g, ox + 6, oy + 44, 8, 2, C.BOOT_SOLE);
  px(g, ox + 18, oy + 44, 8, 2, C.BOOT_SOLE);

  // Speed lines
  px(g, ox + 1, oy + 30, 3, 1, C.SNOW_LIGHT);
  px(g, ox + 28, oy + 31, 3, 1, C.SNOW_LIGHT);
}

function drawPlayerClimb(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  drawPlayerBase(g, ox, oy);

  // Jacket
  px(g, ox + 8, oy + 16, 16, 16, C.JACKET_BLUE);
  px(g, ox + 15, oy + 16, 2, 16, C.ZIPPER_WHITE);
  px(g, ox + 8, oy + 16, 2, 16, C.JACKET_BLUE_DARK);
  px(g, ox + 22, oy + 16, 2, 16, C.JACKET_BLUE_DARK);

  // Arms reaching up
  px(g, ox + 4, oy + 12, 3, 10, C.JACKET_BLUE);
  px(g, ox + 25, oy + 16, 3, 10, C.JACKET_BLUE);
  px(g, ox + 4, oy + 12, 3, 3, C.MITTEN_RED);
  px(g, ox + 25, oy + 16, 3, 3, C.MITTEN_RED);

  // Legs
  px(g, ox + 10, oy + 32, 5, 8, C.PANTS_DARK);
  px(g, ox + 17, oy + 34, 5, 6, C.PANTS_DARK);

  // Boots
  px(g, ox + 9, oy + 40, 7, 6, C.BOOT_BROWN);
  px(g, ox + 16, oy + 40, 7, 6, C.BOOT_BROWN);
  px(g, ox + 9, oy + 44, 7, 2, C.BOOT_SOLE);
  px(g, ox + 16, oy + 44, 7, 2, C.BOOT_SOLE);
}

function drawPlayerThrow(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  drawPlayerBase(g, ox, oy);

  // Jacket
  px(g, ox + 8, oy + 16, 16, 16, C.JACKET_BLUE);
  px(g, ox + 15, oy + 16, 2, 16, C.ZIPPER_WHITE);
  px(g, ox + 8, oy + 16, 2, 16, C.JACKET_BLUE_DARK);
  px(g, ox + 22, oy + 16, 2, 16, C.JACKET_BLUE_DARK);

  // Backpack
  px(g, ox + 23, oy + 18, 4, 10, C.BACKPACK);

  // Left arm at side
  px(g, ox + 5, oy + 20, 3, 8, C.JACKET_BLUE);
  px(g, ox + 5, oy + 27, 3, 3, C.MITTEN_RED);
  // Right arm extended forward throwing
  px(g, ox + 24, oy + 18, 6, 3, C.JACKET_BLUE);
  px(g, ox + 29, oy + 18, 3, 3, C.MITTEN_RED);

  // Net being thrown
  px(g, ox + 30, oy + 16, 2, 2, C.NET_GRAY);

  // Legs
  px(g, ox + 10, oy + 32, 5, 8, C.PANTS_DARK);
  px(g, ox + 17, oy + 32, 5, 8, C.PANTS_DARK);
  px(g, ox + 9, oy + 40, 7, 6, C.BOOT_BROWN);
  px(g, ox + 16, oy + 40, 7, 6, C.BOOT_BROWN);
  px(g, ox + 9, oy + 44, 7, 2, C.BOOT_SOLE);
  px(g, ox + 16, oy + 44, 7, 2, C.BOOT_SOLE);
}

function drawPlayerJump(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  drawPlayerBase(g, ox, oy);

  // Jacket
  px(g, ox + 8, oy + 16, 16, 16, C.JACKET_BLUE);
  px(g, ox + 15, oy + 16, 2, 16, C.ZIPPER_WHITE);
  px(g, ox + 8, oy + 16, 2, 16, C.JACKET_BLUE_DARK);

  // Backpack
  px(g, ox + 23, oy + 18, 4, 10, C.BACKPACK);

  // Arms raised
  px(g, ox + 4, oy + 14, 3, 10, C.JACKET_BLUE);
  px(g, ox + 25, oy + 14, 3, 10, C.JACKET_BLUE);
  px(g, ox + 4, oy + 14, 3, 3, C.MITTEN_RED);
  px(g, ox + 25, oy + 14, 3, 3, C.MITTEN_RED);

  // Legs tucked
  px(g, ox + 10, oy + 32, 5, 6, C.PANTS_DARK);
  px(g, ox + 17, oy + 32, 5, 6, C.PANTS_DARK);

  // Boots close together
  px(g, ox + 10, oy + 38, 6, 6, C.BOOT_BROWN);
  px(g, ox + 16, oy + 38, 6, 6, C.BOOT_BROWN);
  px(g, ox + 10, oy + 42, 6, 2, C.BOOT_SOLE);
  px(g, ox + 16, oy + 42, 6, 2, C.BOOT_SOLE);
}

function drawPlayerCelebrate(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  drawPlayerBase(g, ox, oy);

  // Jacket
  px(g, ox + 8, oy + 16, 16, 16, C.JACKET_BLUE);
  px(g, ox + 15, oy + 16, 2, 16, C.ZIPPER_WHITE);
  px(g, ox + 10, oy + 16, 12, 2, C.JACKET_BLUE_LIGHT);

  // Backpack
  px(g, ox + 23, oy + 18, 4, 10, C.BACKPACK);

  // Arms raised high
  px(g, ox + 4, oy + 8, 3, 12, C.JACKET_BLUE);
  px(g, ox + 25, oy + 8, 3, 12, C.JACKET_BLUE);
  px(g, ox + 4, oy + 8, 3, 3, C.MITTEN_RED);
  px(g, ox + 25, oy + 8, 3, 3, C.MITTEN_RED);

  // Star sparkle above head
  px(g, ox + 15, oy + 0, 2, 2, C.GOLD);
  px(g, ox + 14, oy + 1, 1, 1, C.GOLD_LIGHT);
  px(g, ox + 17, oy + 1, 1, 1, C.GOLD_LIGHT);

  // Legs
  px(g, ox + 10, oy + 32, 5, 8, C.PANTS_DARK);
  px(g, ox + 17, oy + 32, 5, 8, C.PANTS_DARK);
  px(g, ox + 9, oy + 40, 7, 6, C.BOOT_BROWN);
  px(g, ox + 16, oy + 40, 7, 6, C.BOOT_BROWN);
  px(g, ox + 9, oy + 44, 7, 2, C.BOOT_SOLE);
  px(g, ox + 16, oy + 44, 7, 2, C.BOOT_SOLE);
}

function createPlayerTextures(scene: Phaser.Scene): void {
  const FW = 32;
  const FH = 48;
  const FRAMES = 8;
  const g = scene.add.graphics();

  drawPlayerIdle(g, FW * 0, 0);
  drawPlayerWalk1(g, FW * 1, 0);
  drawPlayerWalk2(g, FW * 2, 0);
  drawPlayerSkate(g, FW * 3, 0);
  drawPlayerClimb(g, FW * 4, 0);
  drawPlayerThrow(g, FW * 5, 0);
  drawPlayerJump(g, FW * 6, 0);
  drawPlayerCelebrate(g, FW * 7, 0);

  g.generateTexture('player-sheet', FW * FRAMES, FH);
  g.destroy();

  const tex = scene.textures.get('player-sheet');
  for (let i = 0; i < FRAMES; i++) {
    tex.add(i, 0, i * FW, 0, FW, FH);
  }
}

// ============================================================
// ELF TEXTURES — 3 types, each 3 frames of 24x36
// ============================================================

function drawElfBase(g: Phaser.GameObjects.Graphics, ox: number, oy: number, bodyColor: number, bodyDark: number, hatColor: number, legOffsetL: number, legOffsetR: number): void {
  // Pointed hat
  px(g, ox + 8, oy + 0, 8, 4, hatColor);
  px(g, ox + 10, oy + 0, 4, 2, C.ELF_HAT_TIP); // hat tip highlight
  // Hat brim
  px(g, ox + 6, oy + 4, 12, 2, hatColor);

  // Head
  px(g, ox + 7, oy + 6, 10, 8, C.ELF_SKIN);
  // Pointed ears
  px(g, ox + 5, oy + 8, 2, 4, C.ELF_EARS);
  px(g, ox + 17, oy + 8, 2, 4, C.ELF_EARS);
  // Eyes
  px(g, ox + 9, oy + 9, 2, 2, C.YETI_EYE);
  px(g, ox + 13, oy + 9, 2, 2, C.YETI_EYE);
  px(g, ox + 9, oy + 9, 1, 1, C.YETI_EYE_WHITE);
  px(g, ox + 13, oy + 9, 1, 1, C.YETI_EYE_WHITE);
  // Smile
  px(g, ox + 10, oy + 12, 4, 1, C.MISCHIEF_RED);

  // Body / tunic
  px(g, ox + 6, oy + 14, 12, 10, bodyColor);
  px(g, ox + 6, oy + 14, 2, 10, bodyDark); // left shadow
  px(g, ox + 16, oy + 14, 2, 10, bodyDark); // right shadow
  // Belt
  px(g, ox + 6, oy + 20, 12, 2, C.WOOD_BROWN);
  px(g, ox + 11, oy + 20, 2, 2, C.GOLD); // belt buckle

  // Legs
  px(g, ox + 7 + legOffsetL, oy + 24, 4, 6, bodyDark);
  px(g, ox + 13 + legOffsetR, oy + 24, 4, 6, bodyDark);

  // Boots
  px(g, ox + 6 + legOffsetL, oy + 30, 6, 4, C.BOOT_BROWN);
  px(g, ox + 12 + legOffsetR, oy + 30, 6, 4, C.BOOT_BROWN);
  px(g, ox + 6 + legOffsetL, oy + 32, 6, 2, C.BOOT_SOLE);
  px(g, ox + 12 + legOffsetR, oy + 32, 6, 2, C.BOOT_SOLE);
}

function drawElfScrollItem(g: Phaser.GameObjects.Graphics, ox: number, oy: number, scrollColor: number): void {
  // Scroll held in hand
  px(g, ox + 18, oy + 16, 4, 8, scrollColor);
  px(g, ox + 18, oy + 15, 4, 1, C.SCROLL_EDGE);
  px(g, ox + 18, oy + 24, 4, 1, C.SCROLL_EDGE);
}

function drawElfGoldenSparkles(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  // Sparkle dots around the elf
  px(g, ox + 2, oy + 4, 2, 2, C.GOLD_LIGHT);
  px(g, ox + 20, oy + 2, 2, 2, C.GOLD_LIGHT);
  px(g, ox + 0, oy + 18, 2, 2, C.GOLD);
  px(g, ox + 22, oy + 14, 2, 2, C.GOLD);
}

function createElfTextures(scene: Phaser.Scene): void {
  const FW = 24;
  const FH = 36;

  // Plain elf (green)
  const gp = scene.add.graphics();
  drawElfBase(gp, FW * 0, 0, C.ELF_GREEN, C.ELF_GREEN_DARK, C.ELF_GREEN, 0, 0); // idle
  drawElfBase(gp, FW * 1, 0, C.ELF_GREEN, C.ELF_GREEN_DARK, C.ELF_GREEN, -1, 1); // walk1
  drawElfBase(gp, FW * 2, 0, C.ELF_GREEN, C.ELF_GREEN_DARK, C.ELF_GREEN, 1, -1); // walk2
  gp.generateTexture('elf-plain-sheet', FW * 3, FH);
  gp.destroy();
  const texP = scene.textures.get('elf-plain-sheet');
  for (let i = 0; i < 3; i++) texP.add(i, 0, i * FW, 0, FW, FH);

  // Scroll elf (blue)
  const gs = scene.add.graphics();
  drawElfBase(gs, FW * 0, 0, C.ELF_BLUE, C.ELF_BLUE_DARK, C.ELF_BLUE, 0, 0);
  drawElfScrollItem(gs, FW * 0, 0, C.SCROLL_WHITE);
  drawElfBase(gs, FW * 1, 0, C.ELF_BLUE, C.ELF_BLUE_DARK, C.ELF_BLUE, -1, 1);
  drawElfScrollItem(gs, FW * 1, 0, C.SCROLL_WHITE);
  drawElfBase(gs, FW * 2, 0, C.ELF_BLUE, C.ELF_BLUE_DARK, C.ELF_BLUE, 1, -1);
  drawElfScrollItem(gs, FW * 2, 0, C.SCROLL_WHITE);
  gs.generateTexture('elf-scroll-sheet', FW * 3, FH);
  gs.destroy();
  const texS = scene.textures.get('elf-scroll-sheet');
  for (let i = 0; i < 3; i++) texS.add(i, 0, i * FW, 0, FW, FH);

  // Golden scroll elf (gold)
  const gg = scene.add.graphics();
  drawElfBase(gg, FW * 0, 0, C.ELF_GOLD, C.ELF_GOLD_DARK, C.ELF_GOLD, 0, 0);
  drawElfScrollItem(gg, FW * 0, 0, C.GOLD);
  drawElfGoldenSparkles(gg, FW * 0, 0);
  drawElfBase(gg, FW * 1, 0, C.ELF_GOLD, C.ELF_GOLD_DARK, C.ELF_GOLD, -1, 1);
  drawElfScrollItem(gg, FW * 1, 0, C.GOLD);
  drawElfGoldenSparkles(gg, FW * 1, 0);
  drawElfBase(gg, FW * 2, 0, C.ELF_GOLD, C.ELF_GOLD_DARK, C.ELF_GOLD, 1, -1);
  drawElfScrollItem(gg, FW * 2, 0, C.GOLD);
  drawElfGoldenSparkles(gg, FW * 2, 0);
  gg.generateTexture('elf-golden-sheet', FW * 3, FH);
  gg.destroy();
  const texG = scene.textures.get('elf-golden-sheet');
  for (let i = 0; i < 3; i++) texG.add(i, 0, i * FW, 0, FW, FH);
}

// ============================================================
// SNOWBULLY TEXTURES — body 32x24, wing 12x14
// ============================================================

function drawSnowbullyBody(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  circ(g, ox + 16, oy + 14, 12, C.BULLY_BODY);
  circ(g, ox + 16, oy + 14, 10, C.BULLY_BODY_DARK);
  circ(g, ox + 16, oy + 14, 9, C.BULLY_BODY);
  px(g, ox + 8, oy + 7, 5, 2, C.BULLY_BROW);
  px(g, ox + 19, oy + 7, 5, 2, C.BULLY_BROW);
  px(g, ox + 12, oy + 8, 2, 1, C.BULLY_BROW);
  px(g, ox + 18, oy + 8, 2, 1, C.BULLY_BROW);
  circ(g, ox + 11, oy + 11, 3, C.BULLY_EYE_RED);
  circ(g, ox + 21, oy + 11, 3, C.BULLY_EYE_RED);
  px(g, ox + 11, oy + 11, 2, 2, 0xFFFFFF);
  px(g, ox + 21, oy + 11, 2, 2, 0xFFFFFF);
  px(g, ox + 10, oy + 18, 12, 2, 0x334455);
  px(g, ox + 11, oy + 18, 2, 3, C.BULLY_TOOTH);
  px(g, ox + 15, oy + 18, 2, 4, C.BULLY_TOOTH);
  px(g, ox + 19, oy + 18, 2, 3, C.BULLY_TOOTH);
  px(g, ox + 6, oy + 6, 3, 2, C.SNOW_WHITE);
}

function createSnowbullyTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  // Body: round ice creature
  drawSnowbullyBody(g, 0, 0);

  g.generateTexture('snowbully-body', 32, 24);
  g.clear();

  // Wing: bat-wing shape
  // Main membrane
  px(g, 0, 4, 12, 8, C.BULLY_WING_MEMBRANE);
  // Darker bone structure
  px(g, 0, 4, 2, 10, C.BULLY_WING);
  px(g, 4, 2, 2, 10, C.BULLY_WING);
  px(g, 8, 0, 2, 12, C.BULLY_WING);
  // Wing tips (pointed)
  px(g, 2, 0, 2, 3, C.BULLY_WING_DARK);
  px(g, 6, 0, 2, 2, C.BULLY_WING_DARK);
  px(g, 10, 0, 2, 2, C.BULLY_WING_DARK);
  // Membrane folds
  px(g, 2, 6, 3, 1, C.BULLY_WING_DARK);
  px(g, 6, 5, 3, 1, C.BULLY_WING_DARK);

  g.generateTexture('snowbully-wing', 12, 14);
  g.destroy();
}

// ============================================================
// MISCHIEF ELF TEXTURES — 3 frames of 24x36
// ============================================================

function drawMischiefBase(g: Phaser.GameObjects.Graphics, ox: number, oy: number, legOffsetL: number, legOffsetR: number): void {
  // Jester hat - two-pointed
  px(g, ox + 4, oy + 0, 6, 6, C.MISCHIEF_RED);
  px(g, ox + 14, oy + 0, 6, 6, C.MISCHIEF_PURPLE);
  px(g, ox + 6, oy + 4, 12, 2, C.MISCHIEF_RED); // brim connecting
  // Bells at tips
  circ(g, ox + 5, oy + 1, 2, C.MISCHIEF_BELL);
  circ(g, ox + 19, oy + 1, 2, C.MISCHIEF_BELL);

  // Head
  px(g, ox + 7, oy + 6, 10, 8, C.ELF_SKIN);
  // Pointed ears
  px(g, ox + 5, oy + 8, 2, 4, C.ELF_EARS);
  px(g, ox + 17, oy + 8, 2, 4, C.ELF_EARS);
  // Sneaky narrowed eyes
  px(g, ox + 9, oy + 10, 3, 1, C.YETI_EYE);
  px(g, ox + 13, oy + 10, 3, 1, C.YETI_EYE);
  // Smirk
  px(g, ox + 11, oy + 12, 4, 1, 0xCC5555);
  px(g, ox + 14, oy + 11, 1, 1, 0xCC5555); // upturned corner

  // Body - alternating red/purple
  px(g, ox + 6, oy + 14, 6, 10, C.MISCHIEF_RED);
  px(g, ox + 12, oy + 14, 6, 10, C.MISCHIEF_PURPLE);
  // Belt with pouch
  px(g, ox + 6, oy + 20, 12, 2, C.WOOD_BROWN);
  px(g, ox + 14, oy + 19, 4, 4, C.WOOD_BROWN_DARK); // pouch

  // Arms
  px(g, ox + 3, oy + 16, 3, 6, C.MISCHIEF_RED);
  px(g, ox + 18, oy + 16, 3, 6, C.MISCHIEF_PURPLE);
  // Hands
  px(g, ox + 3, oy + 22, 3, 2, C.ELF_SKIN);
  px(g, ox + 18, oy + 22, 3, 2, C.ELF_SKIN);

  // Legs
  px(g, ox + 7 + legOffsetL, oy + 24, 4, 6, C.MISCHIEF_RED_LIGHT);
  px(g, ox + 13 + legOffsetR, oy + 24, 4, 6, C.MISCHIEF_PURPLE_LIGHT);

  // Boots (curly-toed)
  px(g, ox + 6 + legOffsetL, oy + 30, 6, 4, C.MISCHIEF_RED);
  px(g, ox + 12 + legOffsetR, oy + 30, 6, 4, C.MISCHIEF_PURPLE);
  px(g, ox + 5 + legOffsetL, oy + 32, 2, 2, C.MISCHIEF_RED); // curly toe
  px(g, ox + 18 + legOffsetR, oy + 32, 2, 2, C.MISCHIEF_PURPLE); // curly toe
}

function drawMischiefElfFrame(g: Phaser.GameObjects.Graphics, ox: number, oy: number, frame: number): void {
  const legOffsets: [number, number][] = [[0, 0], [-1, 1], [1, -1]];
  const [legL, legR] = legOffsets[frame] ?? [0, 0];
  drawMischiefBase(g, ox, oy, legL, legR);
}

function createMischiefElfTextures(scene: Phaser.Scene): void {
  const FW = 24;
  const FH = 36;
  const g = scene.add.graphics();

  drawMischiefElfFrame(g, FW * 0, 0, 0);
  drawMischiefElfFrame(g, FW * 1, 0, 1);
  drawMischiefElfFrame(g, FW * 2, 0, 2);

  g.generateTexture('mischief-sheet', FW * 3, FH);
  g.destroy();

  const tex = scene.textures.get('mischief-sheet');
  for (let i = 0; i < 3; i++) tex.add(i, 0, i * FW, 0, FW, FH);

  // Dust sparkle projectile
  const gd = scene.add.graphics();
  // Diamond/star shape
  gd.fillStyle(C.DUST_PINK);
  gd.fillTriangle(4, 0, 0, 4, 4, 8);  // left half
  gd.fillTriangle(4, 0, 8, 4, 4, 8);  // right half
  gd.fillStyle(C.DUST_WHITE);
  gd.fillRect(3, 3, 2, 2); // bright center
  gd.generateTexture('elf-dust-sparkle', 8, 8);
  gd.destroy();
}

// ============================================================
// YETI TEXTURES — composite parts as individual textures
// ============================================================

function drawYetiBody(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  px(g, ox + 4, oy + 4, 48, 64, C.YETI_FUR);
  px(g, ox + 2, oy + 8, 2, 56, C.YETI_FUR);
  px(g, ox + 52, oy + 8, 2, 56, C.YETI_FUR);
  px(g, ox + 8, oy + 2, 40, 2, C.YETI_FUR);
  px(g, ox + 8, oy + 68, 40, 2, C.YETI_FUR);
  px(g, ox + 0, oy + 12, 2, 4, C.YETI_FUR_LIGHT);
  px(g, ox + 0, oy + 28, 2, 6, C.YETI_FUR_LIGHT);
  px(g, ox + 0, oy + 46, 2, 4, C.YETI_FUR_LIGHT);
  px(g, ox + 54, oy + 16, 2, 4, C.YETI_FUR_LIGHT);
  px(g, ox + 54, oy + 34, 2, 6, C.YETI_FUR_LIGHT);
  px(g, ox + 54, oy + 52, 2, 4, C.YETI_FUR_LIGHT);
  px(g, ox + 14, oy + 0, 4, 4, C.YETI_FUR_LIGHT);
  px(g, ox + 26, oy + 0, 4, 3, C.YETI_FUR_LIGHT);
  px(g, ox + 38, oy + 0, 4, 4, C.YETI_FUR_LIGHT);
  px(g, ox + 4, oy + 4, 3, 64, C.YETI_FUR_DARK);
  px(g, ox + 49, oy + 4, 3, 64, C.YETI_FUR_DARK);
  for (let y = 10; y < 65; y += 8) {
    px(g, ox + 8 + (y % 6), oy + y, 12, 1, C.YETI_FUR_DARK);
    px(g, ox + 28 + ((y + 3) % 5), oy + y + 2, 10, 1, C.YETI_FUR_DARK);
  }
}

function createYetiTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  // Body (56x72)
  drawYetiBody(g, 0, 0);

  g.generateTexture('yeti-body', 56, 72);
  g.clear();

  // Belly (34x36)
  circ(g, 17, 18, 16, C.YETI_BELLY);
  // Subtle horizontal texture
  px(g, 4, 10, 26, 1, C.YETI_FUR_LIGHT);
  px(g, 6, 16, 22, 1, C.YETI_FUR_LIGHT);
  px(g, 4, 22, 26, 1, C.YETI_FUR_LIGHT);
  px(g, 6, 28, 22, 1, C.YETI_FUR_LIGHT);

  g.generateTexture('yeti-belly', 34, 36);
  g.clear();

  // Eye (12x12)
  circ(g, 6, 6, 6, C.YETI_EYE_WHITE); // sclera
  circ(g, 6, 6, 4, C.YETI_EYE); // iris
  circ(g, 6, 6, 2, 0x111111); // pupil
  px(g, 3, 3, 2, 2, C.YETI_EYE_SHINE); // reflection dot

  g.generateTexture('yeti-eye', 12, 12);
  g.clear();

  // Nose (18x16)
  circ(g, 9, 9, 8, C.YETI_NOSE);
  circ(g, 9, 9, 6, C.YETI_NOSE); // uniform
  // Nostrils
  circ(g, 6, 10, 2, C.YETI_NOSE_DARK);
  circ(g, 12, 10, 2, C.YETI_NOSE_DARK);
  // Shine highlight
  px(g, 5, 5, 3, 2, 0xFFAAAA);

  g.generateTexture('yeti-nose', 18, 16);
  g.clear();

  // Arm (16x32)
  px(g, 2, 0, 12, 28, C.YETI_FUR);
  px(g, 0, 2, 2, 24, C.YETI_FUR_LIGHT); // fur edge left
  px(g, 14, 2, 2, 24, C.YETI_FUR_LIGHT); // fur edge right
  // Rounded bottom (hand/paw)
  px(g, 4, 26, 8, 4, C.YETI_FUR);
  px(g, 2, 24, 2, 4, C.YETI_FUR_LIGHT); // fur at wrist
  px(g, 12, 24, 2, 4, C.YETI_FUR_LIGHT);
  // Fur texture
  px(g, 4, 6, 6, 1, C.YETI_FUR_DARK);
  px(g, 6, 14, 6, 1, C.YETI_FUR_DARK);
  px(g, 4, 22, 6, 1, C.YETI_FUR_DARK);

  g.generateTexture('yeti-arm', 16, 32);
  g.destroy();
}

// ============================================================
// VILLAIN (Master of Mischief) TEXTURES
// ============================================================

function drawVillainBody(g: Phaser.GameObjects.Graphics, ox: number, oy: number): void {
  px(g, ox + 0, oy + 0, 22, 30, C.VILLAIN_BODY);
  px(g, ox + 4, oy + 2, 14, 12, 0x332233);
  circ(g, ox + 8, oy + 8, 3, C.VILLAIN_EYE);
  circ(g, ox + 14, oy + 8, 3, C.VILLAIN_EYE);
  px(g, ox + 7, oy + 7, 2, 2, C.VILLAIN_EYE_GLOW);
  px(g, ox + 13, oy + 7, 2, 2, C.VILLAIN_EYE_GLOW);
}

function createVillainTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  // Cloak (30x38)
  px(g, 2, 4, 26, 30, C.VILLAIN_CLOAK);
  px(g, 0, 32, 6, 4, C.VILLAIN_CLOAK);
  px(g, 8, 34, 6, 4, C.VILLAIN_CLOAK);
  px(g, 16, 32, 6, 4, C.VILLAIN_CLOAK);
  px(g, 24, 34, 6, 4, C.VILLAIN_CLOAK);
  px(g, 8, 8, 1, 24, C.VILLAIN_CLOAK_LIGHT);
  px(g, 15, 6, 1, 28, C.VILLAIN_CLOAK_LIGHT);
  px(g, 22, 10, 1, 22, C.VILLAIN_CLOAK_LIGHT);
  px(g, 6, 4, 18, 10, C.VILLAIN_CLOAK_LIGHT);

  g.generateTexture('villain-cloak', 30, 38);
  g.clear();

  // Body (22x30)
  drawVillainBody(g, 0, 0);

  g.generateTexture('villain-body', 22, 30);
  g.clear();

  // Crown (16x8)
  // Base band
  px(g, 0, 4, 16, 4, C.VILLAIN_CROWN_GOLD);
  px(g, 0, 6, 16, 2, C.VILLAIN_CROWN_DARK); // shadow bottom
  // Three points
  px(g, 1, 0, 4, 4, C.VILLAIN_CROWN_GOLD);
  px(g, 6, 1, 4, 3, C.VILLAIN_CROWN_GOLD);
  px(g, 11, 0, 4, 4, C.VILLAIN_CROWN_GOLD);
  // Gems
  px(g, 2, 1, 2, 2, C.VILLAIN_GEM_RED);
  px(g, 7, 2, 2, 2, C.VILLAIN_GEM_BLUE);
  px(g, 12, 1, 2, 2, C.VILLAIN_GEM_GREEN);

  g.generateTexture('villain-crown', 16, 8);
  g.destroy();
}

// ============================================================
// ENVIRONMENT TEXTURES
// ============================================================

function createEnvironmentTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();

  // --- Ground tiles (64x64 each) ---

  // Level 1: Snowy earth
  px(g, 0, 0, 64, 64, C.EARTH_BROWN);
  px(g, 0, 0, 64, 52, C.EARTH_BROWN_LIGHT); // lighter top
  // Stone texture
  for (let y = 14; y < 64; y += 12) {
    for (let x = 0; x < 64; x += 16) {
      px(g, x + (y % 8), y, 8, 1, C.EARTH_BROWN);
    }
  }
  // Snow top layer
  px(g, 0, 0, 64, 12, C.SNOW_WHITE);
  px(g, 0, 10, 64, 4, C.SNOW_SHADOW); // snow-earth transition
  px(g, 0, 12, 64, 2, C.SNOW_LIGHT);
  // Grass tufts poking through snow
  px(g, 8, 8, 2, 4, C.GRASS_GREEN);
  px(g, 28, 6, 2, 6, C.GRASS_GREEN_DARK);
  px(g, 50, 8, 2, 4, C.GRASS_GREEN);
  g.generateTexture('ground-l1', 64, 64);
  g.clear();

  // Level 2: Crystal cliff stone
  px(g, 0, 0, 64, 64, C.STONE_PURPLE);
  // Stone block pattern
  for (let y = 0; y < 64; y += 16) {
    const offset = (y % 32 === 0) ? 0 : 8;
    for (let x = offset; x < 64; x += 16) {
      g.lineStyle(1, C.STONE_PURPLE_DARK);
      g.strokeRect(x, y, 16, 16);
    }
  }
  // Crack lines
  g.lineStyle(1, C.STONE_GRAY_DARK);
  g.lineBetween(10, 5, 18, 20);
  g.lineBetween(40, 10, 48, 30);
  g.lineBetween(25, 40, 35, 58);
  // Crystal flecks
  px(g, 15, 12, 2, 2, C.CRYSTAL_VEIN);
  px(g, 45, 35, 2, 2, C.CRYSTAL_VEIN);
  px(g, 30, 50, 2, 2, C.CRYSTAL_VEIN);
  // Snow top strip
  px(g, 0, 0, 64, 6, C.SNOW_LIGHT);
  g.generateTexture('ground-l2', 64, 64);
  g.clear();

  // Level 3: Deep snow
  px(g, 0, 0, 64, 64, C.SNOW_WHITE);
  // Subtle shadow lines
  for (let y = 8; y < 64; y += 10) {
    px(g, 0, y, 64, 1, C.SNOW_SHADOW);
  }
  // Ice patches
  px(g, 10, 20, 14, 8, C.ICE_BLUE);
  px(g, 40, 40, 12, 6, C.ICE_BLUE);
  // Sparkle dots
  px(g, 20, 10, 1, 1, C.GOLD_SHINE);
  px(g, 50, 25, 1, 1, C.GOLD_SHINE);
  px(g, 8, 50, 1, 1, C.GOLD_SHINE);
  g.generateTexture('ground-l3', 64, 64);
  g.clear();

  // --- Platform tiles (64x16 each) ---

  // Level 1: Wood planks with snow cap
  px(g, 0, 4, 64, 12, C.WOOD_BROWN);
  // Plank lines
  for (let x = 0; x < 64; x += 8) {
    px(g, x, 4, 1, 12, x % 16 === 0 ? C.WOOD_BROWN_DARK : C.WOOD_BROWN_LIGHT);
  }
  // Wood grain
  px(g, 4, 8, 6, 1, C.WOOD_GRAIN);
  px(g, 20, 10, 8, 1, C.WOOD_GRAIN);
  px(g, 44, 7, 6, 1, C.WOOD_GRAIN);
  // Snow cap
  px(g, 0, 0, 64, 4, C.SNOW_WHITE);
  px(g, 0, 3, 64, 2, C.SNOW_SHADOW);
  // Shadow underside
  px(g, 0, 14, 64, 2, C.WOOD_BROWN_DARK);
  g.generateTexture('platform-l1', 64, 16);
  g.clear();

  // Level 2: Crystal stone
  px(g, 0, 2, 64, 12, C.STONE_PURPLE);
  // Mortar lines
  for (let x = 0; x < 64; x += 16) {
    px(g, x, 2, 1, 12, C.STONE_MORTAR);
  }
  px(g, 0, 8, 64, 1, C.STONE_MORTAR);
  // Crystal veins
  px(g, 10, 4, 8, 1, C.CRYSTAL_VEIN);
  px(g, 35, 10, 10, 1, C.CRYSTAL_VEIN);
  // Snow/ice glaze on top
  px(g, 0, 0, 64, 3, C.ICE_BLUE);
  px(g, 0, 0, 64, 1, C.SNOW_WHITE);
  // Shadow underside
  px(g, 0, 14, 64, 2, C.STONE_GRAY_DARK);
  g.generateTexture('platform-l2', 64, 16);
  g.clear();

  // Level 3: Ice platform
  px(g, 0, 0, 64, 16, C.ICE_BLUE);
  px(g, 0, 2, 64, 12, C.ICE_BLUE_DARK);
  // White highlight streaks
  px(g, 4, 3, 12, 1, C.SNOW_WHITE);
  px(g, 24, 5, 16, 1, C.SNOW_WHITE);
  px(g, 48, 4, 10, 1, C.SNOW_WHITE);
  // Surface shimmer
  px(g, 0, 0, 64, 2, C.SNOW_WHITE);
  // Shadow underside
  px(g, 0, 14, 64, 2, C.ICE_BLUE_DARK);
  g.generateTexture('platform-l3', 64, 16);
  g.clear();

  // --- Door (40x56) ---
  // Wood planks
  for (let x = 0; x < 40; x += 8) {
    const color = x % 16 === 0 ? C.WOOD_BROWN : C.WOOD_PLANK_ALT;
    px(g, x, 8, 8, 48, color);
    px(g, x, 8, 1, 48, C.WOOD_BROWN_DARK); // plank divider
  }
  // Arch top
  px(g, 4, 0, 32, 12, C.WOOD_BROWN);
  px(g, 8, 0, 24, 4, C.WOOD_BROWN_LIGHT);
  // Hinges
  px(g, 2, 16, 4, 6, C.METAL_DARK);
  px(g, 2, 36, 4, 6, C.METAL_DARK);
  px(g, 3, 17, 2, 4, C.METAL_LIGHT);
  px(g, 3, 37, 2, 4, C.METAL_LIGHT);
  // Doorknob
  circ(g, 32, 30, 4, C.GOLD);
  px(g, 30, 28, 2, 2, C.GOLD_LIGHT); // shine
  g.generateTexture('door', 40, 56);
  g.clear();

  // --- Snowball pile (32x36) - more detailed ---
  circ(g, 16, 20, 12, C.SNOW_WHITE);
  circ(g, 10, 28, 10, C.SNOW_WHITE);
  circ(g, 22, 28, 10, C.SNOW_WHITE);
  // Shadow
  circ(g, 16, 22, 11, C.SNOW_SHADOW);
  circ(g, 16, 20, 10, C.SNOW_WHITE); // restore top
  circ(g, 10, 30, 9, C.SNOW_SHADOW);
  circ(g, 10, 28, 8, C.SNOW_WHITE);
  circ(g, 22, 30, 9, C.SNOW_SHADOW);
  circ(g, 22, 28, 8, C.SNOW_WHITE);
  // Ice crystal detail
  px(g, 14, 16, 2, 3, C.ICE_CRYSTAL);
  px(g, 6, 24, 2, 2, C.ICE_CRYSTAL);
  g.generateTexture('snowball-pile', 32, 36);
  g.clear();

  // --- Coin (16x16) - enhanced ---
  circ(g, 8, 8, 7, C.GOLD);
  circ(g, 8, 8, 6, C.GOLD_LIGHT);
  circ(g, 8, 8, 5, C.GOLD);
  // Rim
  g.lineStyle(1, C.GOLD_DARK);
  g.strokeCircle(8, 8, 7);
  // Shine line
  px(g, 5, 4, 1, 5, C.GOLD_SHINE);
  px(g, 6, 3, 1, 3, C.GOLD_SHINE);
  // "$" symbol
  px(g, 7, 4, 2, 1, C.GOLD_DARK);
  px(g, 6, 5, 2, 1, C.GOLD_DARK);
  px(g, 7, 6, 2, 1, C.GOLD_DARK);
  px(g, 8, 7, 2, 1, C.GOLD_DARK);
  px(g, 7, 8, 2, 1, C.GOLD_DARK);
  px(g, 6, 9, 2, 1, C.GOLD_DARK);
  px(g, 7, 10, 2, 1, C.GOLD_DARK);
  g.generateTexture('coin', 16, 16);
  g.clear();

  // --- Ladder (20x60) ---
  // Side rails
  px(g, 2, 0, 3, 60, C.ROPE_BROWN);
  px(g, 15, 0, 3, 60, C.ROPE_BROWN);
  // Rope twist detail
  for (let y = 0; y < 60; y += 6) {
    px(g, 2, y, 1, 3, C.ROPE_DARK);
    px(g, 4, y + 3, 1, 3, C.ROPE_DARK);
    px(g, 15, y, 1, 3, C.ROPE_DARK);
    px(g, 17, y + 3, 1, 3, C.ROPE_DARK);
  }
  // Rungs
  for (let y = 5; y < 60; y += 15) {
    px(g, 5, y, 10, 3, C.ROPE_BROWN);
    px(g, 5, y, 10, 1, C.ROPE_LIGHT); // highlight top edge
  }
  g.generateTexture('ladder', 20, 60);
  g.clear();

  // --- Crystals (faceted) ---
  // Small (16x16)
  g.fillStyle(C.ICE_CRYSTAL);
  g.fillTriangle(8, 0, 0, 16, 16, 16);
  px(g, 2, 8, 5, 6, 0x99DDFF); // highlight face
  px(g, 10, 8, 5, 6, 0x6699CC); // shadow face
  g.generateTexture('crystal-small', 16, 16);
  g.clear();

  // Medium (32x32)
  g.fillStyle(0x66AAFF);
  g.fillTriangle(16, 0, 0, 32, 32, 32);
  px(g, 4, 16, 10, 12, 0x88CCFF);
  px(g, 18, 16, 10, 12, 0x4488BB);
  g.generateTexture('crystal-medium', 32, 32);
  g.clear();

  // Large (48x48)
  g.fillStyle(0x4488FF);
  g.fillTriangle(24, 0, 0, 48, 48, 48);
  px(g, 6, 24, 16, 18, 0x66AAFF);
  px(g, 26, 24, 16, 18, 0x3366AA);
  g.generateTexture('crystal-large', 48, 48);
  g.clear();

  // --- Net projectile (16x16) ---
  // Net mesh pattern
  px(g, 0, 0, 16, 16, 0x000000); // transparent base (will be overdrawn)
  g.fillStyle(0x000000, 0);
  g.fillRect(0, 0, 16, 16);
  // Grid lines
  g.lineStyle(2, C.NET_GRAY);
  g.lineBetween(0, 0, 16, 16);
  g.lineBetween(16, 0, 0, 16);
  g.lineBetween(8, 0, 8, 16);
  g.lineBetween(0, 8, 16, 8);
  g.lineStyle(1, C.NET_DARK);
  g.strokeRect(1, 1, 14, 14);
  g.generateTexture('net', 16, 16);
  g.clear();

  // --- Tool icons (20x20) ---
  // Ice axe
  px(g, 8, 2, 3, 14, C.WOOD_BROWN); // handle
  px(g, 2, 2, 10, 3, C.METAL_LIGHT); // head
  px(g, 2, 2, 3, 6, C.METAL_DARK); // pick point
  g.generateTexture('tool-iceAxe', 20, 20);
  g.clear();

  // Springboard
  px(g, 2, 14, 16, 4, C.WOOD_BROWN); // board
  px(g, 8, 4, 4, 10, C.METAL_LIGHT); // spring
  px(g, 9, 6, 2, 2, C.METAL_DARK);
  px(g, 9, 10, 2, 2, C.METAL_DARK);
  g.generateTexture('tool-springboard', 20, 20);
  g.clear();

  // Ladder tool
  px(g, 4, 0, 2, 20, C.ROPE_BROWN);
  px(g, 14, 0, 2, 20, C.ROPE_BROWN);
  px(g, 6, 4, 8, 2, C.ROPE_LIGHT);
  px(g, 6, 10, 8, 2, C.ROPE_LIGHT);
  px(g, 6, 16, 8, 2, C.ROPE_LIGHT);
  g.generateTexture('tool-ladder', 20, 20);
  g.clear();

  // --- Treasure item (24x20) ---
  px(g, 2, 4, 20, 14, C.GOLD);
  px(g, 4, 6, 16, 10, C.GOLD_LIGHT);
  px(g, 2, 4, 20, 2, C.GOLD_DARK); // top band
  px(g, 2, 16, 20, 2, C.GOLD_DARK); // bottom band
  px(g, 10, 8, 4, 4, C.VILLAIN_GEM_RED); // central gem
  g.generateTexture('treasure', 24, 20);
  g.clear();

  // --- Shop sign (48x32) ---
  px(g, 0, 0, 48, 32, C.WOOD_BROWN);
  px(g, 2, 2, 44, 28, C.GOLD);
  px(g, 4, 4, 40, 24, C.GOLD_LIGHT);
  // "SHOP" text approximation with pixels
  px(g, 8, 10, 8, 2, C.WOOD_BROWN_DARK);
  px(g, 20, 10, 8, 2, C.WOOD_BROWN_DARK);
  px(g, 32, 10, 8, 2, C.WOOD_BROWN_DARK);
  g.generateTexture('shop-sign', 48, 32);
  g.clear();

  // --- Parachute (48x48) ---
  // Multi-colored canopy
  px(g, 0, 0, 12, 20, 0xFF4444); // red stripe
  px(g, 12, 0, 12, 20, 0xFFCC44); // yellow stripe
  px(g, 24, 0, 12, 20, 0x4488FF); // blue stripe
  px(g, 36, 0, 12, 20, 0x44CC44); // green stripe
  // Canopy bottom curve
  px(g, 2, 18, 44, 4, C.SNOW_WHITE);
  // Strings
  g.lineStyle(1, C.WOOD_BROWN_DARK);
  g.lineBetween(0, 20, 24, 44);
  g.lineBetween(48, 20, 24, 44);
  g.lineBetween(16, 20, 24, 44);
  g.lineBetween(32, 20, 24, 44);
  g.generateTexture('parachute', 48, 48);
  g.clear();

  // --- Prize box (28x28) ---
  px(g, 0, 0, 28, 28, 0xFF4488);
  px(g, 12, 0, 4, 28, C.GOLD);
  px(g, 0, 12, 28, 4, C.GOLD);
  // Ribbon bow
  circ(g, 14, 14, 4, C.GOLD_LIGHT);
  px(g, 12, 12, 4, 4, C.GOLD);
  g.generateTexture('prize-box', 28, 28);
  g.clear();

  // --- Clock face (80x80) ---
  circ(g, 40, 40, 38, C.SNOW_WHITE);
  g.lineStyle(2, 0x333333);
  g.strokeCircle(40, 40, 38);
  // Hour markers
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI * 2) / 12 - Math.PI / 2;
    const x = 40 + Math.cos(angle) * 32;
    const y = 40 + Math.sin(angle) * 32;
    px(g, Math.floor(x) - 1, Math.floor(y) - 1, 3, 3, 0x333333);
  }
  g.generateTexture('clock-face', 80, 80);
  g.clear();

  // --- Weight block (30x24) ---
  px(g, 0, 0, 30, 24, 0x888888);
  px(g, 2, 2, 26, 20, 0x999999);
  g.lineStyle(1, 0x666666);
  g.strokeRect(0, 0, 30, 24);
  // Highlight
  px(g, 2, 2, 26, 2, 0xAAAAAA);
  g.generateTexture('weight', 30, 24);
  g.clear();

  // --- Background gradient ---
  g.fillGradientStyle(C.SKY_DEEP_BLUE, C.SKY_DEEP_BLUE, 0x2d2d6b, 0x2d2d6b);
  g.fillRect(0, 0, 800, 600);
  g.generateTexture('bg-mountain', 800, 600);
  g.clear();

  // --- Elf dust (legacy key still used by some scenes) ---
  g.fillStyle(C.DUST_PINK, 0.7);
  g.fillCircle(4, 4, 4);
  g.generateTexture('elf-dust', 8, 8);
  g.clear();

  // --- Snowflake particle (4x4) ---
  circ(g, 2, 2, 2, C.SNOW_WHITE);
  px(g, 1, 0, 1, 4, C.SNOW_WHITE); // cross
  px(g, 0, 1, 4, 1, C.SNOW_WHITE);
  g.generateTexture('snowflake', 4, 4);
  g.clear();

  // --- Gold sparkle particle (4x4) ---
  px(g, 1, 0, 2, 4, C.GOLD);
  px(g, 0, 1, 4, 2, C.GOLD);
  px(g, 1, 1, 2, 2, C.GOLD_LIGHT);
  g.generateTexture('gold-sparkle', 4, 4);
  g.clear();

  // --- Impact star (8x8) ---
  px(g, 3, 0, 2, 8, C.SNOW_WHITE);
  px(g, 0, 3, 8, 2, C.SNOW_WHITE);
  px(g, 1, 1, 2, 2, C.SNOW_WHITE);
  px(g, 5, 1, 2, 2, C.SNOW_WHITE);
  px(g, 1, 5, 2, 2, C.SNOW_WHITE);
  px(g, 5, 5, 2, 2, C.SNOW_WHITE);
  g.generateTexture('impact-star', 8, 8);
  g.clear();

  // --- Ice crystal particle (6x8) for trap effect ---
  g.fillStyle(C.ICE_CRYSTAL);
  g.fillTriangle(3, 0, 0, 8, 6, 8);
  px(g, 1, 4, 2, 3, 0x99DDFF);
  g.generateTexture('ice-crystal-particle', 6, 8);
  g.clear();

  g.destroy();
}

// ============================================================
// EFFECT TEXTURES (additional particles)
// ============================================================

function createEffectTextures(scene: Phaser.Scene): void {
  // Poof cloud circle (8x8)
  const g = scene.add.graphics();
  circ(g, 4, 4, 4, C.SNOW_WHITE);
  circ(g, 4, 4, 3, C.SNOW_LIGHT);
  g.generateTexture('poof-cloud', 8, 8);
  g.destroy();
}

// ============================================================
// PRIZE TEXTURES — 15 individual toy icons at 36x36
// ============================================================

function createPrizeTextures(scene: Phaser.Scene): void {
  const g = scene.add.graphics();
  const W = 36;
  const H = 36;

  // --- Flute (horizontal silver tube with finger holes) ---
  px(g, 3, 14, 30, 8, C.SILVER);
  px(g, 3, 14, 30, 3, C.SILVER_LIGHT); // highlight
  px(g, 1, 16, 3, 4, C.SILVER_DARK);   // mouthpiece
  px(g, 31, 13, 4, 10, C.SILVER);       // bell flare
  px(g, 31, 13, 4, 3, C.SILVER_LIGHT);
  // Finger holes
  px(g, 10, 18, 2, 2, C.SILVER_DARK);
  px(g, 15, 18, 2, 2, C.SILVER_DARK);
  px(g, 20, 18, 2, 2, C.SILVER_DARK);
  px(g, 25, 18, 2, 2, C.SILVER_DARK);
  // Subtle shine
  px(g, 8, 14, 2, 1, C.SNOW_WHITE);
  g.generateTexture('prize-flute', W, H);
  g.clear();

  // --- Toy Train (red locomotive with wheels) ---
  px(g, 8, 10, 18, 14, C.TOY_RED);         // body
  px(g, 8, 8, 14, 4, C.TOY_RED_DARK);       // roof
  px(g, 22, 10, 4, 14, C.TOY_RED_DARK);     // cab back
  px(g, 10, 4, 4, 6, C.METAL_DARK);          // smokestack
  circ(g, 12, 3, 3, C.SNOW_LIGHT);           // smoke puff
  px(g, 18, 12, 5, 5, C.ICE_BLUE);           // window
  px(g, 19, 13, 3, 3, C.SNOW_LIGHT);         // window shine
  px(g, 5, 22, 3, 3, C.TOY_RED);             // cowcatcher
  circ(g, 12, 26, 4, C.METAL_DARK);          // wheel left
  circ(g, 12, 26, 2, C.METAL_LIGHT);         // hub left
  circ(g, 22, 26, 4, C.METAL_DARK);          // wheel right
  circ(g, 22, 26, 2, C.METAL_LIGHT);         // hub right
  px(g, 8, 24, 18, 1, C.METAL_DARK);         // undercarriage
  g.generateTexture('prize-toyTrain', W, H);
  g.clear();

  // --- Spinning Top (cone with colored stripes) ---
  // Build from bottom up, narrowing
  px(g, 16, 30, 4, 4, C.METAL_DARK);         // spindle tip
  px(g, 10, 26, 16, 4, C.TOP_BLUE);           // wide base
  px(g, 12, 22, 12, 4, C.TOY_RED);            // mid band
  px(g, 13, 18, 10, 4, C.TOP_GREEN);          // upper band
  px(g, 14, 14, 8, 4, C.TOP_BLUE);            // top band
  px(g, 15, 10, 6, 4, C.TOY_RED);             // top tip
  px(g, 16, 8, 4, 2, C.GOLD);                 // handle nub
  // Highlights
  px(g, 14, 22, 2, 4, C.SNOW_WHITE);
  px(g, 15, 18, 2, 4, C.SNOW_WHITE);
  g.generateTexture('prize-spinningTop', W, H);
  g.clear();

  // --- Jack-in-the-Box (box with spring and jester head) ---
  px(g, 8, 18, 20, 14, C.TOY_RED);            // box body
  px(g, 8, 18, 20, 2, C.JACK_PURPLE);         // top trim
  px(g, 8, 30, 20, 2, C.JACK_PURPLE);         // bottom trim
  // Star pattern on front
  px(g, 14, 23, 2, 2, C.JACK_YELLOW);
  px(g, 20, 23, 2, 2, C.JACK_YELLOW);
  px(g, 17, 26, 2, 2, C.JACK_YELLOW);
  // Crank
  px(g, 28, 24, 4, 2, C.METAL_DARK);
  px(g, 30, 22, 2, 4, C.METAL_DARK);
  // Spring
  px(g, 16, 14, 4, 2, C.METAL_LIGHT);
  px(g, 14, 12, 4, 2, C.METAL_LIGHT);
  px(g, 18, 10, 4, 2, C.METAL_LIGHT);
  // Jester head
  circ(g, 18, 6, 4, C.JACK_YELLOW);
  px(g, 15, 5, 2, 2, C.YETI_EYE);             // eyes
  px(g, 19, 5, 2, 2, C.YETI_EYE);
  px(g, 17, 8, 2, 1, C.TOY_RED);               // smile
  g.generateTexture('prize-jackInTheBox', W, H);
  g.clear();

  // --- Music Box (wooden box with open lid and note) ---
  px(g, 6, 18, 24, 14, C.MUSIC_BOX_WOOD);     // box body
  px(g, 6, 18, 24, 2, C.GOLD_DARK);            // hinge line
  px(g, 6, 30, 24, 2, C.WOOD_BROWN_DARK);      // bottom shadow
  // Open lid (tilted back)
  px(g, 6, 8, 24, 10, C.MUSIC_BOX_LID);
  px(g, 6, 8, 24, 2, C.MUSIC_BOX_WOOD);        // lid top edge
  px(g, 8, 10, 20, 2, C.GOLD_DARK);            // lid inner shadow
  // Musical note inside
  circ(g, 17, 14, 2, C.NOTE_BLACK);            // note head
  px(g, 19, 8, 2, 6, C.NOTE_BLACK);             // note stem
  px(g, 19, 8, 4, 2, C.NOTE_BLACK);             // note flag
  g.generateTexture('prize-musicBox', W, H);
  g.clear();

  // --- Snow Globe (glass sphere on wood base) ---
  circ(g, 18, 14, 12, C.GLOBE_GLASS);          // glass sphere
  circ(g, 18, 14, 11, C.GLOBE_GLASS_DARK);     // inner shadow ring
  circ(g, 18, 14, 9, C.GLOBE_GLASS);           // inner fill
  // Tiny mountain inside
  g.fillStyle(C.MOUNTAIN_MID);
  g.fillTriangle(14, 20, 18, 10, 22, 20);
  px(g, 16, 10, 4, 2, C.SNOW_WHITE);            // snow cap
  // Snow particles inside
  px(g, 12, 9, 1, 1, C.SNOW_WHITE);
  px(g, 22, 11, 1, 1, C.SNOW_WHITE);
  px(g, 15, 16, 1, 1, C.SNOW_WHITE);
  px(g, 20, 8, 1, 1, C.SNOW_WHITE);
  // Glass highlight
  px(g, 11, 8, 2, 4, C.SNOW_WHITE);
  // Base/pedestal
  px(g, 10, 26, 16, 4, C.WOOD_BROWN);
  px(g, 8, 28, 20, 4, C.WOOD_BROWN_DARK);
  g.generateTexture('prize-snowGlobe', W, H);
  g.clear();

  // --- Teddy Bear (round bear with ears, belly, scarf) ---
  // Head
  circ(g, 18, 10, 7, C.BEAR_BROWN);
  // Ears
  circ(g, 11, 5, 3, C.BEAR_BROWN);
  circ(g, 25, 5, 3, C.BEAR_BROWN);
  circ(g, 11, 5, 2, C.BEAR_BROWN_LIGHT);       // inner ear
  circ(g, 25, 5, 2, C.BEAR_BROWN_LIGHT);
  // Face
  px(g, 15, 9, 2, 2, C.YETI_EYE);              // eyes
  px(g, 21, 9, 2, 2, C.YETI_EYE);
  px(g, 17, 12, 2, 2, C.BEAR_BROWN_DARK);       // nose
  px(g, 16, 14, 4, 1, C.BEAR_BROWN_DARK);       // mouth
  // Scarf
  px(g, 12, 16, 12, 3, C.TOY_RED);
  px(g, 22, 16, 3, 6, C.TOY_RED_DARK);          // scarf tail
  // Body
  px(g, 11, 19, 14, 12, C.BEAR_BROWN);
  circ(g, 18, 24, 4, C.BEAR_BROWN_LIGHT);       // belly
  // Arms
  px(g, 7, 20, 4, 8, C.BEAR_BROWN);
  px(g, 25, 20, 4, 8, C.BEAR_BROWN);
  // Legs
  px(g, 12, 30, 4, 4, C.BEAR_BROWN_DARK);
  px(g, 20, 30, 4, 4, C.BEAR_BROWN_DARK);
  g.generateTexture('prize-teddyBear', W, H);
  g.clear();

  // --- Wind-Up Robot (boxy body with antenna and key) ---
  // Antenna
  px(g, 17, 1, 2, 4, C.METAL_DARK);
  circ(g, 18, 1, 2, C.TOY_RED);                 // antenna ball
  // Head
  px(g, 12, 5, 12, 8, C.SILVER);
  px(g, 12, 5, 12, 2, C.SILVER_LIGHT);          // highlight
  px(g, 14, 7, 2, 3, C.ROBOT_BLUE);             // left eye
  px(g, 20, 7, 2, 3, C.ROBOT_BLUE);             // right eye
  px(g, 15, 11, 6, 1, C.METAL_DARK);            // mouth grill
  // Body
  px(g, 10, 13, 16, 14, C.SILVER_DARK);
  px(g, 10, 13, 16, 2, C.SILVER);               // top edge
  // Chest panel with lights
  px(g, 13, 16, 10, 8, C.METAL_DARK);
  px(g, 15, 18, 2, 2, C.TOY_RED);               // red light
  px(g, 19, 18, 2, 2, C.TOP_GREEN);             // green light
  px(g, 17, 21, 2, 2, C.ROBOT_BLUE);            // blue light
  // Arms
  px(g, 6, 15, 4, 10, C.SILVER);
  px(g, 26, 15, 4, 10, C.SILVER);
  // Wind-up key (right side)
  px(g, 30, 18, 4, 2, C.ROBOT_KEY);
  px(g, 32, 16, 2, 6, C.ROBOT_KEY);
  // Legs
  px(g, 12, 27, 4, 6, C.SILVER_DARK);
  px(g, 20, 27, 4, 6, C.SILVER_DARK);
  // Feet
  px(g, 10, 31, 8, 3, C.METAL_DARK);
  px(g, 18, 31, 8, 3, C.METAL_DARK);
  g.generateTexture('prize-windUpRobot', W, H);
  g.clear();

  // --- Kaleidoscope (tube with colorful end pattern) ---
  // Tube body (horizontal, slightly angled via stepped rows)
  px(g, 8, 13, 24, 10, C.KALEIDOSCOPE_BODY);
  px(g, 8, 13, 24, 3, C.JACK_PURPLE);           // highlight stripe
  // Colorful end cap (left)
  circ(g, 8, 18, 6, C.YETI_EYE);                // dark circle base
  px(g, 4, 14, 4, 4, C.TOY_RED);                // red segment
  px(g, 8, 14, 4, 4, C.TOP_GREEN);              // green segment
  px(g, 4, 18, 4, 4, C.TOP_BLUE);               // blue segment
  px(g, 8, 18, 4, 4, C.JACK_YELLOW);            // yellow segment
  circ(g, 8, 18, 2, C.SNOW_WHITE);              // center dot
  // Eyepiece end (right)
  px(g, 30, 14, 4, 8, C.METAL_DARK);
  px(g, 30, 14, 4, 2, C.METAL_LIGHT);
  g.generateTexture('prize-kaleidoscope', W, H);
  g.clear();

  // --- Yo-Yo (two-tone disc with string) ---
  circ(g, 18, 14, 10, C.YOYO_BLUE);             // right half (full circle base)
  // Left half overlay
  px(g, 8, 5, 10, 19, C.YOYO_RED);              // crude left half
  circ(g, 18, 14, 10, 0x000000);                 // clip redraw the circle outline
  circ(g, 18, 14, 10, C.YOYO_BLUE);             // redraw full
  // Split: left side red
  g.fillStyle(C.YOYO_RED);
  g.fillRect(8, 5, 10, 19);
  // Mask: re-fill circle to clean edges
  circ(g, 18, 14, 10, C.YOYO_BLUE);
  // Overwrite left semicircle
  for (let row = -10; row <= 10; row++) {
    const halfW = Math.floor(Math.sqrt(100 - row * row));
    if (halfW > 0) {
      px(g, 18 - halfW, 14 + row, halfW, 1, C.YOYO_RED);
    }
  }
  // Center hub
  circ(g, 18, 14, 3, C.METAL_LIGHT);
  circ(g, 18, 14, 2, C.SILVER);
  // String
  px(g, 17, 24, 2, 10, C.SNOW_WHITE);
  // Highlight
  px(g, 14, 8, 2, 2, C.SNOW_WHITE);
  g.generateTexture('prize-yoyo', W, H);
  g.clear();

  // --- Rubber Duck (yellow duck with orange beak) ---
  // Body
  circ(g, 16, 20, 10, C.DUCK_YELLOW);
  circ(g, 16, 20, 8, C.DUCK_YELLOW_LIGHT);      // belly highlight
  // Head
  circ(g, 22, 10, 7, C.DUCK_YELLOW);
  // Eye
  px(g, 24, 8, 2, 2, 0x111111);
  px(g, 24, 8, 1, 1, C.SNOW_WHITE);              // eye shine
  // Beak
  px(g, 28, 11, 4, 2, C.DUCK_ORANGE);
  px(g, 28, 13, 3, 1, C.DUCK_ORANGE);
  // Wing
  px(g, 10, 18, 8, 4, C.DUCK_YELLOW_LIGHT);
  // Tail
  px(g, 5, 16, 3, 4, C.DUCK_YELLOW);
  px(g, 4, 14, 2, 3, C.DUCK_YELLOW);
  // Water ripple
  px(g, 6, 30, 20, 2, C.ICE_BLUE);
  px(g, 8, 32, 16, 1, C.ICE_BLUE_DARK);
  g.generateTexture('prize-rubberDuck', W, H);
  g.clear();

  // --- Toy Drum (cylinder with zigzag and sticks) ---
  // Drum body
  px(g, 8, 12, 20, 18, C.DRUM_TAN);
  px(g, 8, 12, 20, 3, C.DRUM_TAN_DARK);          // shadow under top
  // Top rim
  px(g, 6, 10, 24, 4, C.TOY_RED);
  // Bottom rim
  px(g, 6, 28, 24, 4, C.TOY_RED);
  // Drum head (top surface)
  px(g, 8, 10, 20, 3, C.SNOW_WHITE);
  px(g, 10, 10, 16, 1, C.SNOW_LIGHT);
  // Zigzag pattern (V shapes)
  for (let i = 0; i < 5; i++) {
    const bx = 10 + i * 4;
    px(g, bx, 16, 2, 4, C.TOY_RED);
    px(g, bx + 2, 20, 2, 4, C.TOY_RED);
  }
  // Drumsticks (crossed)
  // Stick 1: top-left to center
  for (let s = 0; s < 10; s++) {
    px(g, 4 + s * 2, 2 + s, 2, 2, C.WOOD_BROWN);
  }
  // Stick 2: top-right to center
  for (let s = 0; s < 10; s++) {
    px(g, 28 - s * 2, 2 + s, 2, 2, C.WOOD_BROWN);
  }
  // Stick tips (white balls)
  circ(g, 5, 3, 2, C.SNOW_WHITE);
  circ(g, 29, 3, 2, C.SNOW_WHITE);
  g.generateTexture('prize-toyDrum', W, H);
  g.clear();

  // --- Paper Airplane (folded triangle) ---
  // Main wing (top)
  g.fillStyle(C.PAPER_WHITE);
  g.fillTriangle(4, 18, 32, 14, 4, 8);
  // Bottom wing (slightly darker)
  g.fillStyle(C.PAPER_SHADOW);
  g.fillTriangle(4, 18, 32, 14, 4, 26);
  // Center fold crease
  px(g, 4, 17, 28, 2, C.PAPER_SHADOW);
  // Nose highlight
  px(g, 30, 13, 2, 2, C.SNOW_WHITE);
  // Motion lines behind
  px(g, 1, 12, 2, 1, C.SILVER_DARK);
  px(g, 0, 18, 3, 1, C.SILVER_DARK);
  px(g, 1, 24, 2, 1, C.SILVER_DARK);
  g.generateTexture('prize-paperAirplane', W, H);
  g.clear();

  // --- Toy Sailboat (hull with mast and sail) ---
  // Hull
  px(g, 6, 22, 24, 4, C.BOAT_HULL);
  px(g, 8, 26, 20, 3, C.BOAT_HULL);
  px(g, 10, 29, 16, 2, C.WOOD_BROWN_DARK);       // keel
  px(g, 6, 22, 24, 1, C.WOOD_BROWN_LIGHT);       // deck line
  // Mast
  px(g, 17, 5, 2, 18, C.WOOD_BROWN_DARK);
  // Sail
  g.fillStyle(C.BOAT_SAIL);
  g.fillTriangle(19, 7, 30, 20, 19, 20);
  px(g, 19, 7, 1, 13, C.PAPER_SHADOW);            // sail leading edge
  // Flag
  px(g, 19, 4, 5, 3, C.TOY_RED);
  // Water
  px(g, 4, 32, 28, 2, C.ICE_BLUE);
  px(g, 6, 34, 24, 1, C.ICE_BLUE_DARK);
  g.generateTexture('prize-toySailboat', W, H);
  g.clear();

  // --- Magnet Set (red horseshoe U-shape) ---
  // Left arm
  px(g, 8, 6, 6, 22, C.TOY_RED);
  // Right arm
  px(g, 22, 6, 6, 22, C.TOY_RED);
  // Bottom curve
  px(g, 8, 24, 20, 6, C.TOY_RED);
  px(g, 14, 26, 8, 4, C.TOY_RED_DARK);           // inner curve shadow
  // Silver tips (poles)
  px(g, 8, 6, 6, 5, C.MAGNET_GRAY);
  px(g, 22, 6, 6, 5, C.MAGNET_GRAY);
  px(g, 8, 6, 6, 2, C.SILVER_LIGHT);              // tip highlights
  px(g, 22, 6, 6, 2, C.SILVER_LIGHT);
  // Inner U-gap
  px(g, 14, 6, 8, 18, 0x000000, 0);               // transparent (no-op, just for clarity)
  // Force lines (small attraction indicators)
  px(g, 10, 4, 1, 2, C.ICE_BLUE);
  px(g, 25, 4, 1, 2, C.ICE_BLUE);
  px(g, 12, 3, 1, 2, C.ICE_BLUE);
  px(g, 23, 3, 1, 2, C.ICE_BLUE);
  g.generateTexture('prize-magnetSet', W, H);
  g.clear();

  g.destroy();
}

// ============================================================
// ALIAS TEXTURES — standalone single-frame textures for scenes
// that create sprites directly (LevelScene, YetiGateScene, etc.)
// ============================================================

function createAliasTextures(scene: Phaser.Scene): void {
  // 'player' — idle frame (32x48)
  {
    const g = scene.add.graphics();
    drawPlayerIdle(g, 0, 0);
    g.generateTexture('player', 32, 48);
    g.destroy();
  }

  // 'elf-plain' — idle frame (24x36)
  {
    const g = scene.add.graphics();
    drawElfBase(g, 0, 0, C.ELF_GREEN, C.ELF_GREEN_DARK, C.ELF_GREEN, 0, 0);
    g.generateTexture('elf-plain', 24, 36);
    g.destroy();
  }

  // 'elf-scroll' — idle frame (24x36)
  {
    const g = scene.add.graphics();
    drawElfBase(g, 0, 0, C.ELF_BLUE, C.ELF_BLUE_DARK, C.ELF_BLUE, 0, 0);
    drawElfScrollItem(g, 0, 0, C.SCROLL_WHITE);
    g.generateTexture('elf-scroll', 24, 36);
    g.destroy();
  }

  // 'elf-golden' — idle frame (24x36)
  {
    const g = scene.add.graphics();
    drawElfBase(g, 0, 0, C.ELF_GOLD, C.ELF_GOLD_DARK, C.ELF_GOLD, 0, 0);
    drawElfScrollItem(g, 0, 0, C.GOLD);
    drawElfGoldenSparkles(g, 0, 0);
    g.generateTexture('elf-golden', 24, 36);
    g.destroy();
  }

  // 'snowbully' — alias for snowbully-body (32x24)
  {
    const g = scene.add.graphics();
    drawSnowbullyBody(g, 0, 0);
    g.generateTexture('snowbully', 32, 24);
    g.destroy();
  }

  // 'elf-mischief' — idle frame (24x36)
  {
    const g = scene.add.graphics();
    drawMischiefElfFrame(g, 0, 0, 0);
    g.generateTexture('elf-mischief', 24, 36);
    g.destroy();
  }

  // 'yeti' — the yeti body for YetiGateScene (56x72)
  {
    const g = scene.add.graphics();
    drawYetiBody(g, 0, 0);
    g.generateTexture('yeti', 56, 72);
    g.destroy();
  }

  // 'villain' — the villain body for CastleMazeScene (22x30)
  {
    const g = scene.add.graphics();
    drawVillainBody(g, 0, 0);
    g.generateTexture('villain', 22, 30);
    g.destroy();
  }
}

// ============================================================
// ANIMATIONS
// ============================================================

function createAnimations(scene: Phaser.Scene): void {
  // Player animations
  scene.anims.create({
    key: 'player-idle',
    frames: [{ key: 'player-sheet', frame: 0 }],
    frameRate: 1,
    repeat: -1,
  });

  scene.anims.create({
    key: 'player-walk',
    frames: [
      { key: 'player-sheet', frame: 0 },
      { key: 'player-sheet', frame: 1 },
      { key: 'player-sheet', frame: 0 },
      { key: 'player-sheet', frame: 2 },
    ],
    frameRate: 8,
    repeat: -1,
  });

  scene.anims.create({
    key: 'player-skate',
    frames: [{ key: 'player-sheet', frame: 3 }],
    frameRate: 1,
    repeat: -1,
  });

  scene.anims.create({
    key: 'player-climb',
    frames: [{ key: 'player-sheet', frame: 4 }],
    frameRate: 1,
    repeat: -1,
  });

  scene.anims.create({
    key: 'player-throw',
    frames: [{ key: 'player-sheet', frame: 5 }],
    frameRate: 1,
    repeat: -1,
  });

  scene.anims.create({
    key: 'player-jump',
    frames: [{ key: 'player-sheet', frame: 6 }],
    frameRate: 1,
    repeat: -1,
  });

  scene.anims.create({
    key: 'player-celebrate',
    frames: [{ key: 'player-sheet', frame: 7 }],
    frameRate: 1,
    repeat: -1,
  });

  // Elf animations (per type)
  for (const type of ['plain', 'scroll', 'golden'] as const) {
    const key = `elf-${type}-sheet`;

    scene.anims.create({
      key: `elf-${type}-idle`,
      frames: [{ key, frame: 0 }],
      frameRate: 1,
      repeat: -1,
    });

    scene.anims.create({
      key: `elf-${type}-walk`,
      frames: [
        { key, frame: 0 },
        { key, frame: 1 },
        { key, frame: 0 },
        { key, frame: 2 },
      ],
      frameRate: 6,
      repeat: -1,
    });
  }

  // Mischief elf animations
  scene.anims.create({
    key: 'mischief-idle',
    frames: [{ key: 'mischief-sheet', frame: 0 }],
    frameRate: 1,
    repeat: -1,
  });

  scene.anims.create({
    key: 'mischief-walk',
    frames: [
      { key: 'mischief-sheet', frame: 0 },
      { key: 'mischief-sheet', frame: 1 },
      { key: 'mischief-sheet', frame: 0 },
      { key: 'mischief-sheet', frame: 2 },
    ],
    frameRate: 6,
    repeat: -1,
  });
}
