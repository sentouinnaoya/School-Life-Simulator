import path from 'node:path';
import { PixelCanvas, mix, shade } from '../lib/PixelCanvas';
import type { HairColorId, HairStyleId, UniformId } from '@/types/game';

interface OutfitSpec {
  type: 'blazer' | 'vest' | 'track' | 'teacher' | 'apron';
  main: string;
  dark: string;
  shirt: string;
  accent: 'tie' | 'bow' | 'none';
  accentCol: string;
  bottom: 'pants' | 'skirt' | 'longskirt';
  bottomCol: string;
}

interface SpriteCharSpec {
  key: string;
  hair: string;
  iris: string;
  style: 'short' | 'parted' | 'wavy' | 'long' | 'messy' | 'spiky' | 'bun';
  outfit: OutfitSpec;
  book?: boolean;
}

const SKIN = '#F8DCC8';
const LASH = '#2A1E2E';
const OUTLINE = (n: [number, number, number, number]) => mix(n, '#25182B', 0.72);

const HAIR_MASKS: Record<SpriteCharSpec['style'], string[]> = {
  short: [
    '................',
    '.....hhhhhh.....',
    '...hhhllhhhhh...',
    '..hhlllhhhhhhh..',
    '.hhhhhhhhhhhhhh.',
    '.hhhhhhhhhhhhhh.',
    '.hhhshhhhhshhhh.',
    '.hh.s..ss..s.hh.',
    '.hh..........hh.',
    '.s............s.',
  ],
  parted: [
    '................',
    '....hhhhhhh.....',
    '..hhhhllhhhhh...',
    '.hhhlllhhhhhhh..',
    '.hhhhhhshhhhhhh.',
    '.hhhhhs.shhhhhh.',
    '.hhhhs...shhhhh.',
    '.hh.s.....s.hhh.',
    '.hh..........hh.',
    '.s............s.',
  ],
  wavy: [
    '................',
    '....hhhhhhh.....',
    '..hhhhllhhhhh...',
    '.hhhlllhhhhhhh..',
    '.hhhhhhhhhhhhhh.',
    '.hhhhhhhhhhhhhhh',
    '.hhhhhhhhs..hhhh',
    '.hhhhs......shh.',
    'hhh..........hhh',
    'hh............hh',
    'hs............sh',
    '.h............h.',
  ],
  long: [
    '................',
    '.....hhhhhh.....',
    '...hhhllhhhhh...',
    '..hhlllhhhhhhh..',
    '.hhhhhhhhhhhhhh.',
    '.hhhhhhhhhhhhhh.',
    '.hhhhhhhhhhhhhh.',
    '.hhsssssssssshh.',
    '.hh..........hh.',
    '.hh..........hh.',
    '.hh..........hh.',
    '.hh..........hh.',
    '..h..........h..',
  ],
  messy: [
    '...h...h..h.....',
    '..hhhhhhhhh.h...',
    '..hhhhllhhhhh...',
    '.hhhlllhhhhhhhh.',
    'hhhhhhhhhhhhhhh.',
    '.hhhhhhhhhhhhhh.',
    '.hhshshhhshshhh.',
    '.hh.s.hhh.s..hh.',
    '.hh....s.....hh.',
    '..h..........h..',
  ],
  spiky: [
    '.h..h.....h..h..',
    '.hhhhh...hhhhh..',
    '..hhhhhhhhhhhh..',
    '.hhhhllhhhhhhhh.',
    'hhhhlllhhhhhhhhh',
    '.hhhhhhhhhhhhhh.',
    '.hhhshhhhshhhhh.',
    '.hh.s.hs.s..shh.',
    '.h............h.',
  ],
  bun: [
    '................',
    '.....hhhhhh.....',
    '...hhhhshhhhh...',
    '..hhlhhshhhlhh..',
    '.hhlhhhshhhhlhh.',
    '.hhhhhh..hhhhhh.',
    '.hhhhs....shhhh.',
    '.hhs........shh.',
    '.hh..........hh.',
    '.hh..........hh.',
    '..s..........s..',
  ],
};

function headIn(x: number, y: number, ext = 0): boolean {
  const dx = (x + 0.5 - 8) / (6.4 + ext);
  const dy = (y + 0.5 - 7.5) / (6.1 + ext);
  return dx * dx + dy * dy <= 1;
}

function drawLegs(c: PixelCanvas, ch: SpriteCharSpec, dir: 'down' | 'up' | 'side', step: 0 | 1 | 2): void {
  const o = ch.outfit;
  const shoe = '#4A3328';
  const sock = '#F2EFEA';
  const lOff = step === 1 ? -1 : step === 2 ? 1 : 0;
  const rOff = -lOff;

  if (o.bottom === 'skirt') {
    c.rect(4, 19, 8, 2, o.bottomCol);
    c.px(6, 20, shade(o.bottomCol, -0.3));
    c.px(9, 20, shade(o.bottomCol, -0.3));
    if (dir === 'side') {
      const s = step === 1 ? -1 : step === 2 ? 1 : 0;
      c.rect(6 + s, 21, 2, 1, SKIN);
      c.rect(6 + s, 22, 2, 1, sock);
      c.rect(6 + s, 23, 3, 1, shoe);
      c.rect(8 - s, 21, 2, 1, SKIN);
      c.rect(8 - s, 22, 2, 1, sock);
      c.rect(8 - s, 23, 3, 1, shoe);
    } else {
      c.rect(5, 21 + Math.min(0, lOff), 2, 1, SKIN);
      c.rect(5, 22 + Math.min(0, lOff), 2, 1, sock);
      c.rect(5, 23 + Math.min(0, lOff), 2, 1, shoe);
      c.rect(9, 21 + Math.min(0, rOff), 2, 1, SKIN);
      c.rect(9, 22 + Math.min(0, rOff), 2, 1, sock);
      c.rect(9, 23 + Math.min(0, rOff), 2, 1, shoe);
    }
  } else if (o.bottom === 'longskirt') {
    c.rect(4, 19, 8, 3, o.bottomCol);
    c.rect(4, 21, 8, 1, shade(o.bottomCol, -0.2));
    if (dir === 'side') {
      const s = step === 1 ? -1 : step === 2 ? 1 : 0;
      c.rect(6 + s, 22, 3, 1, SKIN);
      c.rect(6 + s, 23, 4, 1, shoe);
    } else {
      c.rect(5, 22 + Math.min(0, lOff), 2, 1, SKIN);
      c.rect(5, 23 + Math.min(0, lOff), 2, 1, shoe);
      c.rect(9, 22 + Math.min(0, rOff), 2, 1, SKIN);
      c.rect(9, 23 + Math.min(0, rOff), 2, 1, shoe);
    }
  } else {
    if (dir === 'side') {
      const s = step === 1 ? -1 : step === 2 ? 1 : 0;
      c.rect(5 + s, 19, 3, 4, shade(o.bottomCol, -0.15));
      c.rect(5 + s, 23, 4, 1, shoe);
      c.rect(8 - s, 19, 3, 4, o.bottomCol);
      c.rect(8 - s, 23, 4, 1, shoe);
    } else {
      c.rect(5, 19, 6, 2, o.bottomCol);
      c.rect(5, 21 + Math.min(0, lOff), 2, 2, o.bottomCol);
      c.rect(5, 23 + Math.min(0, lOff), 2, 1, shoe);
      c.rect(9, 21 + Math.min(0, rOff), 2, 2, o.bottomCol);
      c.rect(9, 23 + Math.min(0, rOff), 2, 1, shoe);
    }
  }
}

function drawTorso(c: PixelCanvas, ch: SpriteCharSpec, dir: 'down' | 'up' | 'side', step: 0 | 1 | 2): void {
  const o = ch.outfit;
  const armSwing = step === 1 ? 1 : step === 2 ? -1 : 0;

  if (dir === 'side') {
    c.rect(5, 13, 6, 6, o.main);
    c.rect(5, 13, 1, 6, shade(o.main, -0.25));
    if (o.type === 'track') c.rect(5, 13, 2, 6, o.dark);
    if (o.type === 'vest') c.rect(7, 13, 2, 6, o.shirt);
    c.px(10, 13, o.shirt);
    if (o.accent === 'bow') c.px(10, 14, o.accentCol);
    if (o.accent === 'tie') c.rect(10, 14, 1, 2, o.accentCol);
    c.rect(7 + armSwing, 14, 2, 5, shade(o.main, -0.28));
    c.rect(7 + armSwing, 19, 2, 1, SKIN);
    if (ch.book) {
      c.rect(9, 15, 3, 4, '#A6754B');
      c.rect(10, 16, 1, 2, '#FFF6EC');
    }
    return;
  }

  c.rect(4, 13, 8, 6, o.main);
  if (o.type === 'track') {
    c.rect(4, 13, 2, 6, o.dark);
    c.rect(10, 13, 2, 6, o.dark);
    if (dir === 'down') {
      c.rect(6, 13, 4, 1, o.dark);
      c.rect(7, 14, 2, 5, '#C9CED8');
    }
  } else if (o.type === 'vest') {
    c.rect(4, 13, 1, 6, o.shirt);
    c.rect(11, 13, 1, 6, o.shirt);
    if (dir === 'down') {
      c.rect(6, 13, 4, 2, o.shirt);
      c.rect(7, 14, 2, 3, o.accentCol);
    }
  } else if (o.type === 'apron') {
    c.rect(5, 13, 6, 6, '#F5EFE6');
    c.rect(4, 13, 1, 6, o.main);
    c.rect(11, 13, 1, 6, o.main);
  } else {
    c.rect(4, 13, 1, 6, o.dark);
    c.rect(11, 13, 1, 6, o.dark);
    if (dir === 'down') {
      c.rect(6, 13, 4, 1, o.shirt);
      c.rect(7, 14, 2, 1, o.shirt);
      if (o.type === 'teacher') c.rect(7, 15, 2, 1, o.shirt);
      if (o.accent === 'bow') {
        c.px(6, 14, o.accentCol);
        c.px(9, 14, o.accentCol);
        c.rect(7, 14, 2, 1, shade(o.accentCol, -0.25));
      }
      if (o.accent === 'tie') c.rect(7, 14, 2, 3, o.accentCol);
      c.px(7, 17, '#D9BF86');
    } else {
      c.rect(6, 13, 4, 1, shade(o.main, -0.2));
    }
  }

  c.rect(3, 14 + Math.max(0, armSwing), 1, 4, shade(o.main, -0.28));
  c.px(3, 18 + Math.max(0, armSwing), SKIN);
  c.rect(12, 14 + Math.max(0, -armSwing), 1, 4, shade(o.main, -0.28));
  c.px(12, 18 + Math.max(0, -armSwing), SKIN);

  if (ch.book && dir === 'down') {
    c.rect(10, 15, 3, 4, '#A6754B');
    c.rect(11, 16, 1, 2, '#FFF6EC');
  }
}

function drawFrame(ch: SpriteCharSpec, dir: 'down' | 'up' | 'side', step: 0 | 1 | 2): PixelCanvas {
  const c = new PixelCanvas(16, 24);
  const hb = ch.hair;
  const hs = shade(hb, -0.3);
  const hl = shade(hb, 0.28);
  const skS = shade(SKIN, -0.12);
  const bob = step === 0 ? 0 : -1;

  const paintMask = (mask: string[]) => {
    const H: Record<string, string | [number, number, number, number]> = { h: hb, l: hl, s: hs };
    mask.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const chPx = row[x];
        if (chPx && H[chPx]) c.px(x, y + bob, H[chPx]!);
      }
    });
  };

  if (dir === 'down') {
    if (ch.style === 'long') {
      c.rect(1, 9 + bob, 3, 10, hs);
      c.rect(12, 9 + bob, 3, 10, hs);
    }
    if (ch.style === 'bun') c.ellipse(13.5, 11.5 + bob, 2, 2, hs);
    drawLegs(c, ch, dir, step);
    drawTorso(c, ch, dir, step);
    c.ellipse(8, 7.5 + bob, 6.4, 6.1, SKIN);
    for (const ex of [4, 10]) {
      c.rect(ex, 8 + bob, 2, 1, LASH);
      c.rect(ex, 9 + bob, 2, 2, ch.iris);
      c.px(ex, 9 + bob, '#FFFFFF');
      c.px(ex + 1, 10 + bob, shade(ch.iris, -0.35));
    }
    c.px(3, 11 + bob, '#F3AFA6');
    c.px(12, 11 + bob, '#F3AFA6');
    c.rect(7, 11 + bob, 2, 1, '#C0605A');
    paintMask(HAIR_MASKS[ch.style]);
  } else if (dir === 'up') {
    drawLegs(c, ch, dir, step);
    drawTorso(c, ch, dir, step);
    c.ellipse(8, 7.5 + bob, 6.4, 6.1, SKIN);
    const m = HAIR_MASKS[ch.style];
    for (let y = 0; y < 13; y++) {
      for (let x = 0; x < 16; x++) {
        const p = m[y]?.[x] ?? '.';
        if (p !== '.' || (headIn(x, y) && y <= 11)) {
          c.px(x, y + bob, y === 3 && x > 4 && x < 11 ? hl : y >= 10 ? hs : hb);
        }
      }
    }
    if (ch.style === 'long') {
      c.rect(3, 12 + bob, 10, 7, hb);
      c.rect(3, 17 + bob, 10, 2, hs);
      for (let x = 4; x < 12; x += 3) c.rect(x, 12 + bob, 1, 6, hs);
    }
    if (ch.style === 'bun') {
      c.ellipse(8, 10.5 + bob, 2.6, 2.1, hs);
      c.px(7, 9 + bob, hl);
    }
  } else {
    if (ch.style === 'long') c.rect(2, 8 + bob, 5, 11, hs);
    drawLegs(c, ch, dir, step);
    drawTorso(c, ch, dir, step);
    c.ellipse(8, 7.5 + bob, 6.4, 6.1, SKIN);
    c.rect(10, 8 + bob, 2, 1, LASH);
    c.rect(10, 9 + bob, 2, 2, ch.iris);
    c.px(10, 9 + bob, '#FFFFFF');
    c.px(11, 10 + bob, shade(ch.iris, -0.35));
    c.px(12, 11 + bob, '#C0605A');
    c.px(9, 11 + bob, '#F3AFA6');
    const backLen: Record<SpriteCharSpec['style'], number> = {
      short: 9,
      parted: 9,
      long: 12,
      wavy: 11,
      messy: 10,
      spiky: 9,
      bun: 9,
    };
    for (let y = 0; y < 14; y++) {
      for (let x = 0; x < 16; x++) {
        if (!headIn(x, y, 0.6)) continue;
        const fringe = (y === 6 && x >= 9) || (y === 7 && x >= 11 && ch.style !== 'bun');
        if (y <= 5 || (x <= 7 && y <= backLen[ch.style]) || fringe) {
          c.px(x, y + bob, y === 2 && x > 4 && x < 11 ? hl : fringe ? hs : hb);
        }
      }
    }
    if (ch.style === 'spiky') {
      for (const [x, y] of [
        [3, 1],
        [6, 0],
        [9, 0],
        [12, 1],
        [1, 4],
      ]) {
        c.px(x!, y! + bob, hb);
      }
    }
    if (ch.style === 'messy') {
      for (const [x, y] of [
        [5, 0],
        [10, 0],
        [13, 8],
      ]) {
        c.px(x!, y! + bob, hb);
      }
    }
    if (ch.style === 'bun') {
      c.ellipse(2.5, 9.5 + bob, 2.3, 2.3, hs);
      c.px(2, 8 + bob, hl);
    }
    if (ch.style !== 'long' && ch.style !== 'wavy') {
      c.px(7, 9 + bob, SKIN);
      c.px(7, 10 + bob, skS);
    }
  }

  c.outline(OUTLINE);
  return c;
}

// 4 rows (down, left, right, up) x 3 columns (idle, step1, step2) => 48x96 spritesheet
function buildSheet(ch: SpriteCharSpec): PixelCanvas {
  const sheet = new PixelCanvas(48, 96);
  const steps: Array<0 | 1 | 2> = [0, 1, 2];
  steps.forEach((st, col) => {
    sheet.blit(drawFrame(ch, 'down', st), col * 16, 0);
    sheet.blit(drawFrame(ch, 'side', st), col * 16, 24, { flipX: true });
    sheet.blit(drawFrame(ch, 'side', st), col * 16, 48);
    sheet.blit(drawFrame(ch, 'up', st), col * 16, 72);
  });
  return sheet;
}

const HAIR_COLOR_HEX: Record<HairColorId, string> = {
  dark: '#2A2735',
  brown: '#7A4E2D',
  auburn: '#9E4B3B',
  navy: '#2D3E66',
};

const BLAZER_BOY: OutfitSpec = {
  type: 'blazer',
  main: '#2B3652',
  dark: '#1E2740',
  shirt: '#F6F3EE',
  accent: 'tie',
  accentCol: '#1E2233',
  bottom: 'pants',
  bottomCol: '#384056',
};

const VEST_BOY: OutfitSpec = {
  type: 'vest',
  main: '#E8DAC2',
  dark: '#CBB89A',
  shirt: '#FFFFFF',
  accent: 'tie',
  accentCol: '#2B3652',
  bottom: 'pants',
  bottomCol: '#384056',
};

const BLAZER_GIRL: OutfitSpec = {
  type: 'blazer',
  main: '#2B3652',
  dark: '#1E2740',
  shirt: '#F6F3EE',
  accent: 'bow',
  accentCol: '#D2434E',
  bottom: 'skirt',
  bottomCol: '#3A4466',
};

export function generateAllSprites(assetsRoot: string): void {
  const playerDir = path.join(assetsRoot, 'characters', 'player');
  const npcDir = path.join(assetsRoot, 'characters', 'npcs');
  const uiDir = path.join(assetsRoot, 'ui');

  const hairStyles: HairStyleId[] = ['short', 'parted', 'wavy'];
  const hairColors: HairColorId[] = ['dark', 'brown', 'auburn', 'navy'];
  const uniforms: UniformId[] = ['blazer', 'vest'];

  let count = 0;
  for (const style of hairStyles) {
    for (const color of hairColors) {
      for (const uniform of uniforms) {
        const key = `player_${style}_${color}_${uniform}`;
        const spec: SpriteCharSpec = {
          key,
          hair: HAIR_COLOR_HEX[color],
          iris: '#3E3A5C',
          style,
          outfit: uniform === 'blazer' ? BLAZER_BOY : VEST_BOY,
        };
        buildSheet(spec).savePNG(path.join(playerDir, `${key}.png`));
        count++;
      }
    }
  }

  const npcs: SpriteCharSpec[] = [
    { key: 'aiko', hair: '#2E2638', iris: '#4E3F78', style: 'long', outfit: BLAZER_GIRL },
    { key: 'yuki', hair: '#BE8E5E', iris: '#9A6230', style: 'wavy', outfit: BLAZER_GIRL },
    { key: 'ren', hair: '#25242E', iris: '#46606E', style: 'messy', outfit: BLAZER_BOY, book: true },
    {
      key: 'kaito',
      hair: '#7E4F2C',
      iris: '#7A4A22',
      style: 'spiky',
      outfit: {
        type: 'track',
        main: '#F3F3F1',
        dark: '#2B3652',
        shirt: '#2B3652',
        accent: 'none',
        accentCol: '#2B3652',
        bottom: 'pants',
        bottomCol: '#2B3652',
      },
    },
    {
      key: 'sakura',
      hair: '#7B5536',
      iris: '#6A4A36',
      style: 'bun',
      outfit: {
        type: 'teacher',
        main: '#8E5E3D',
        dark: '#6E472E',
        shirt: '#F4E6CC',
        accent: 'none',
        accentCol: '#E2B85C',
        bottom: 'longskirt',
        bottomCol: '#6E472E',
      },
    },
    // Background NPCs
    {
      key: 'librarian',
      hair: '#4A3C4E',
      iris: '#3E3A5C',
      style: 'bun',
      outfit: {
        type: 'teacher',
        main: '#4F6D63',
        dark: '#3A534B',
        shirt: '#F7F1E4',
        accent: 'none',
        accentCol: '#E2B85C',
        bottom: 'longskirt',
        bottomCol: '#3A4456',
      },
    },
    {
      key: 'cook',
      hair: '#5B4636',
      iris: '#4A3626',
      style: 'short',
      outfit: {
        type: 'apron',
        main: '#D27D56',
        dark: '#A85F3E',
        shirt: '#FFFFFF',
        accent: 'none',
        accentCol: '#FFFFFF',
        bottom: 'pants',
        bottomCol: '#384056',
      },
    },
    { key: 'classmate_a', hair: '#4A3626', iris: '#3E3A5C', style: 'short', outfit: BLAZER_BOY },
    { key: 'classmate_b', hair: '#3B2D3A', iris: '#5A4A66', style: 'parted', outfit: BLAZER_GIRL },
  ];

  for (const npc of npcs) {
    buildSheet(npc).savePNG(path.join(npcDir, `${npc.key}.png`));
  }

  // Interaction speech bubble marker ("!") 16x16
  const bubble = new PixelCanvas(16, 16);
  bubble.rect(2, 1, 12, 10, '#2B3652');
  bubble.rect(3, 2, 10, 8, '#FFFFFF');
  bubble.rect(5, 11, 3, 2, '#FFFFFF');
  bubble.px(5, 13, '#2B3652');
  bubble.px(4, 11, '#2B3652');
  bubble.px(8, 11, '#2B3652');
  bubble.px(6, 13, '#2B3652');
  bubble.px(7, 12, '#2B3652');
  // Exclamation mark
  bubble.rect(7, 3, 2, 4, '#2B3652');
  bubble.rect(7, 8, 2, 1, '#EE8FA3');
  bubble.savePNG(path.join(uiDir, 'interact_bubble.png'));

  console.log(`Generated ${count} player sprite sheets, ${npcs.length} NPC sprite sheets, and interact_bubble.png.`);
}
