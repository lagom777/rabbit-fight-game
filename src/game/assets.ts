export type Sheet = {
  img: HTMLImageElement;
  cols: number;
  rows: number;
  fw: number;
  fh: number;
};

export type GameAssets = {
  player: Sheet;
  dokkaebi: Sheet;
  ghost: Sheet;
  fox: Sheet;
  boss: Sheet;
  projectile: Sheet;
  impact: Sheet;
  gem: HTMLImageElement;
  rock: HTMLImageElement;
  lantern: HTMLImageElement;
  stump: HTMLImageElement;
  bush: HTMLImageElement;
  ground: HTMLImageElement;
  keyart: HTMLImageElement;
};

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`failed to load ${src}`));
    img.src = src;
  });
}

function sheet(img: HTMLImageElement, cols: number, rows: number): Sheet {
  return { img, cols, rows, fw: img.width / cols, fh: img.height / rows };
}

export async function loadAssets(): Promise<GameAssets> {
  const [
    player,
    dokkaebi,
    ghost,
    fox,
    boss,
    projectile,
    impact,
    gem,
    rock,
    lantern,
    stump,
    bush,
    ground,
    keyart,
  ] = await Promise.all([
    loadImage("/sprites/player.png"),
    loadImage("/sprites/dokkaebi.png"),
    loadImage("/sprites/ghost.png"),
    loadImage("/sprites/fox.png"),
    loadImage("/sprites/boss.png"),
    loadImage("/sprites/projectile.png"),
    loadImage("/sprites/impact.png"),
    loadImage("/sprites/gem.png"),
    loadImage("/sprites/rock.png"),
    loadImage("/sprites/lantern.png"),
    loadImage("/sprites/stump.png"),
    loadImage("/sprites/bush.png"),
    loadImage("/map/ground.png"),
    loadImage("/map/keyart.jpg"),
  ]);

  return {
    player: sheet(player, 4, 4),
    dokkaebi: sheet(dokkaebi, 2, 2),
    ghost: sheet(ghost, 2, 2),
    fox: sheet(fox, 2, 2),
    boss: sheet(boss, 2, 2),
    projectile: sheet(projectile, 2, 2),
    impact: sheet(impact, 2, 2),
    gem,
    rock,
    lantern,
    stump,
    bush,
    ground,
    keyart,
  };
}

export function drawSheet(
  ctx: CanvasRenderingContext2D,
  sheet: Sheet,
  frame: number,
  x: number,
  y: number,
  w: number,
  h: number,
  flipX = false,
) {
  const n = sheet.cols * sheet.rows;
  const i = ((frame % n) + n) % n;
  const col = i % sheet.cols;
  const row = Math.floor(i / sheet.cols);
  ctx.save();
  ctx.translate(x, y);
  if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(sheet.img, col * sheet.fw, row * sheet.fh, sheet.fw, sheet.fh, -w / 2, -h / 2, w, h);
  ctx.restore();
}
