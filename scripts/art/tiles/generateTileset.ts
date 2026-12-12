import path from 'node:path';
import { PixelCanvas, alpha, shade } from '../lib/PixelCanvas';
import { T, TILESET_COLS, TILESET_ROWS, TILE_SIZE } from './tilesetSpec';

function tileOrigin(gid: number): [number, number] {
  const idx = gid - 1;
  return [(idx % TILESET_COLS) * TILE_SIZE, Math.floor(idx / TILESET_COLS) * TILE_SIZE];
}

function drawTile(sheet: PixelCanvas, gid: number, draw: (c: PixelCanvas) => void): void {
  const tile = new PixelCanvas(TILE_SIZE, TILE_SIZE);
  draw(tile);
  const [ox, oy] = tileOrigin(gid);
  sheet.blit(tile, ox, oy);
}

export function generateTileset(outFile: string): void {
  const sheet = new PixelCanvas(TILESET_COLS * TILE_SIZE, TILESET_ROWS * TILE_SIZE);

  // ---------------- Row 0: Floors ----------------
  const drawWood = (c: PixelCanvas, alt: boolean) => {
    const colors = ['#C89B62', '#C2945B', '#CE9F68', '#C5975E'];
    for (let y = 0; y < 16; y++) {
      const plank = Math.floor(y / 4);
      const base = colors[(plank + (alt ? 1 : 0)) % colors.length]!;
      for (let x = 0; x < 16; x++) {
        let col = base;
        if (y % 4 === 3) col = '#AC7F4B';
        else if ((x + plank * 7 + (alt ? 5 : 0)) % 16 === 0) col = '#A67A47';
        else if ((x * 5 + y * 11) % 19 === 0) col = '#BE8F56';
        c.px(x, y, col);
      }
    }
  };
  drawTile(sheet, T.WOOD_FLOOR, (c) => drawWood(c, false));
  drawTile(sheet, T.WOOD_FLOOR_ALT, (c) => drawWood(c, true));

  const drawStoneFloor = (c: PixelCanvas, alt: boolean) => {
    c.rect(0, 0, 16, 16, alt ? '#E5D7BE' : '#E8DCC4');
    c.rect(0, 0, 16, 1, '#D3C4A8');
    c.rect(0, 0, 1, 16, '#D3C4A8');
    c.rect(8, 0, 1, 16, '#D8CAB0');
    c.rect(0, 8, 16, 1, '#D8CAB0');
    c.px(3, 3, '#EFE5D2');
    c.px(11, 11, '#EFE5D2');
  };
  drawTile(sheet, T.HALL_FLOOR, (c) => drawStoneFloor(c, false));
  drawTile(sheet, T.HALL_FLOOR_ALT, (c) => drawStoneFloor(c, true));

  drawTile(sheet, T.CAFE_FLOOR, (c) => {
    c.rect(0, 0, 8, 8, '#F5EBDC');
    c.rect(8, 8, 8, 8, '#F5EBDC');
    c.rect(8, 0, 8, 8, '#E7D8C3');
    c.rect(0, 8, 8, 8, '#E7D8C3');
    c.rect(0, 15, 16, 1, '#D7C6AE');
  });

  drawTile(sheet, T.ROOF_FLOOR, (c) => {
    c.rect(0, 0, 16, 16, '#CFCAC2');
    c.rect(0, 0, 16, 1, '#BBB5AC');
    c.rect(0, 0, 1, 16, '#BBB5AC');
    c.px(5, 6, '#DCD8D1');
    c.px(12, 11, '#C3BEB6');
  });

  drawTile(sheet, T.ROOF_FLOOR_EDGE, (c) => {
    c.rect(0, 0, 16, 16, '#C4BEB5');
    c.rect(0, 0, 16, 2, '#A7A198');
  });

  drawTile(sheet, T.LIB_CARPET, (c) => {
    c.rect(0, 0, 16, 16, '#B86E78');
    for (let y = 0; y < 16; y += 4) {
      for (let x = 0; x < 16; x += 4) {
        c.px(x + 1, y + 1, '#C9838C');
        c.px(x + 2, y + 2, '#A75E68');
      }
    }
  });

  drawTile(sheet, T.LIB_CARPET_BORDER, (c) => {
    c.rect(0, 0, 16, 16, '#9B5660');
    c.rect(2, 2, 12, 12, '#C88991');
    c.rect(3, 3, 10, 10, '#B86E78');
  });

  const drawGrass = (c: PixelCanvas, petals: boolean) => {
    c.rect(0, 0, 16, 16, '#76B362');
    for (const [x, y] of [
      [2, 3],
      [7, 11],
      [12, 4],
      [4, 13],
      [13, 12],
    ] as Array<[number, number]>) {
      c.px(x, y, '#629E50');
      c.px(x + 1, y - 1, '#89C473');
    }
    if (petals) {
      c.px(3, 5, '#F8C4D0');
      c.px(4, 5, '#EE8FA3');
      c.px(11, 9, '#F8C4D0');
      c.px(8, 14, '#FAD6DF');
    }
  };
  drawTile(sheet, T.GRASS, (c) => drawGrass(c, false));
  drawTile(sheet, T.GRASS_PETALS, (c) => drawGrass(c, true));

  drawTile(sheet, T.STONE_PATH, (c) => {
    c.rect(0, 0, 16, 16, '#DDD2BE');
    c.rect(1, 1, 6, 6, '#E8DFCE');
    c.rect(9, 1, 6, 6, '#E5DAC8');
    c.rect(1, 9, 6, 6, '#E5DAC8');
    c.rect(9, 9, 6, 6, '#EBE2D2');
  });

  drawTile(sheet, T.TRACK_LANE, (c) => {
    c.rect(0, 0, 16, 16, '#C4684D');
    c.px(3, 4, '#B55B41');
    c.px(11, 10, '#D1765B');
    c.px(7, 13, '#B55B41');
  });

  drawTile(sheet, T.TRACK_LINE, (c) => {
    c.rect(0, 0, 16, 16, '#C4684D');
    c.rect(0, 7, 16, 2, '#F7EFE6');
  });

  drawTile(sheet, T.ROAD, (c) => {
    c.rect(0, 0, 16, 16, '#5A6070');
    c.px(3, 5, '#4F5564');
    c.px(12, 11, '#666D7E');
    c.rect(0, 0, 16, 1, '#8D919E');
  });

  drawTile(sheet, T.CROSSWALK, (c) => {
    c.rect(0, 0, 16, 16, '#5A6070');
    c.rect(2, 2, 12, 4, '#F1EEE8');
    c.rect(2, 10, 12, 4, '#F1EEE8');
  });

  // ---------------- Row 1: Walls & Windows ----------------
  drawTile(sheet, T.WALL_TOP, (c) => {
    c.rect(0, 0, 16, 16, '#F2E5D2');
    c.rect(0, 0, 16, 2, '#D7C3A5');
    c.rect(0, 14, 16, 2, '#DFCCB0');
  });

  drawTile(sheet, T.WALL_LOWER, (c) => {
    c.rect(0, 0, 16, 4, '#F2E5D2');
    c.rect(0, 4, 16, 2, '#C79460');
    c.rect(0, 6, 16, 8, '#A9784A');
    c.rect(0, 14, 16, 2, '#805734');
    c.rect(7, 6, 1, 8, '#97693E');
  });

  drawTile(sheet, T.WALL_SIDE, (c) => {
    c.rect(0, 0, 16, 16, '#E4D4BC');
    c.rect(0, 0, 3, 16, '#BFA98C');
    c.rect(13, 0, 3, 16, '#BFA98C');
  });

  drawTile(sheet, T.EXT_WALL_TOP, (c) => {
    c.rect(0, 0, 16, 16, '#EFE4D2');
    c.rect(0, 0, 16, 3, '#D2C1A9');
    c.rect(2, 5, 12, 9, '#9DC9E3');
    c.rect(2, 5, 12, 1, '#FFFFFF');
    c.rect(2, 13, 12, 1, '#FFFFFF');
    c.rect(2, 5, 1, 9, '#FFFFFF');
    c.rect(13, 5, 1, 9, '#FFFFFF');
    c.rect(7, 5, 2, 9, '#FFFFFF');
  });

  drawTile(sheet, T.EXT_WALL_BRICK, (c) => {
    c.rect(0, 0, 16, 16, '#C48A6A');
    for (let y = 0; y < 16; y += 4) {
      c.rect(0, y, 16, 1, '#A97254');
      const off = (y / 4) % 2 === 0 ? 0 : 4;
      for (let x = off; x < 16; x += 8) c.rect(x, y, 1, 4, '#A97254');
    }
    c.rect(0, 14, 16, 2, '#8B5C43');
  });

  drawTile(sheet, T.WINDOW_LEFT, (c) => {
    c.rect(0, 0, 16, 16, '#E4D4BC');
    c.rect(1, 0, 11, 16, '#FFFFFF');
    c.rect(2, 1, 9, 14, '#A8D4EC');
    c.rect(2, 1, 9, 4, '#C8E6F6');
    c.rect(6, 0, 1, 16, '#FFFFFF');
    c.rect(1, 7, 11, 2, '#FFFFFF');
    c.rect(12, 0, 4, 16, '#F2E7D6');
  });

  drawTile(sheet, T.WINDOW_BACK, (c) => {
    c.rect(0, 0, 16, 16, '#F2E5D2');
    c.rect(1, 2, 14, 12, '#FFFFFF');
    c.rect(2, 3, 12, 10, '#A8D4EC');
    c.rect(2, 3, 12, 3, '#CCE8F8');
    c.rect(7, 2, 2, 12, '#FFFFFF');
    c.rect(1, 8, 14, 1, '#FFFFFF');
  });

  drawTile(sheet, T.DOOR_SLIDE_TOP, (c) => {
    c.rect(0, 0, 16, 16, '#9B6A3F');
    c.rect(2, 2, 12, 12, '#BFE0F0');
    c.rect(2, 2, 12, 3, '#D8EFF9');
    c.rect(7, 2, 2, 12, '#9B6A3F');
    c.rect(0, 0, 16, 2, '#784E2B');
  });

  drawTile(sheet, T.DOOR_SLIDE_BOT, (c) => {
    c.rect(0, 0, 16, 16, '#9B6A3F');
    c.rect(2, 2, 12, 11, '#AD7A4C');
    c.rect(3, 5, 2, 4, '#E2B85C');
    c.rect(0, 14, 16, 2, '#784E2B');
  });

  drawTile(sheet, T.DOOR_DOUBLE_L, (c) => {
    c.rect(0, 0, 16, 16, '#8B5E39');
    c.rect(2, 2, 12, 7, '#BFE0F0');
    c.rect(2, 10, 12, 5, '#A77449');
    c.rect(12, 11, 2, 2, '#E2B85C');
  });

  drawTile(sheet, T.DOOR_DOUBLE_R, (c) => {
    c.rect(0, 0, 16, 16, '#8B5E39');
    c.rect(2, 2, 12, 7, '#BFE0F0');
    c.rect(2, 10, 12, 5, '#A77449');
    c.rect(2, 11, 2, 2, '#E2B85C');
  });

  drawTile(sheet, T.STAIRS_UP, (c) => {
    for (let y = 0; y < 16; y += 4) {
      c.rect(0, y, 16, 3, '#D6CBB8');
      c.rect(0, y + 3, 16, 1, '#9E9484');
    }
    c.rect(0, 0, 2, 16, '#7E5A3C');
    c.rect(14, 0, 2, 16, '#7E5A3C');
  });

  drawTile(sheet, T.STAIRS_DOWN, (c) => {
    for (let y = 0; y < 16; y += 4) {
      c.rect(0, y, 16, 3, '#BFB4A1');
      c.rect(0, y + 3, 16, 1, '#867C6D');
    }
    c.rect(0, 0, 2, 16, '#7E5A3C');
    c.rect(14, 0, 2, 16, '#7E5A3C');
  });

  drawTile(sheet, T.FENCE_H, (c) => {
    c.rect(0, 0, 16, 16, '#A9D3EC');
    c.rect(0, 2, 16, 2, '#7D8796');
    c.rect(0, 13, 16, 3, '#8E97A6');
    for (let x = 0; x < 16; x += 4) {
      c.line(x, 4, x + 3, 13, '#9BA5B4');
      c.line(x + 3, 4, x, 13, '#9BA5B4');
    }
  });

  drawTile(sheet, T.FENCE_V, (c) => {
    c.rect(0, 0, 16, 16, '#C4BEB5');
    c.rect(6, 0, 4, 16, '#7D8796');
    c.rect(7, 0, 2, 16, '#AEB7C5');
  });

  drawTile(sheet, T.FENCE_CORNER, (c) => {
    c.rect(0, 0, 16, 16, '#A9D3EC');
    c.rect(5, 2, 6, 14, '#7D8796');
    c.rect(6, 2, 4, 14, '#AEB7C5');
  });

  // ---------------- Row 2: Classroom & School Fixtures ----------------
  const chalkBase = (c: PixelCanvas, leftEdge: boolean, rightEdge: boolean) => {
    c.rect(0, 0, 16, 16, '#F2E5D2');
    c.rect(leftEdge ? 1 : 0, 1, 16 - (leftEdge ? 1 : 0) - (rightEdge ? 1 : 0), 14, '#8A5D38');
    c.rect(leftEdge ? 2 : 0, 2, 16 - (leftEdge ? 2 : 0) - (rightEdge ? 2 : 0), 11, '#2F5D4A');
    c.rect(leftEdge ? 2 : 0, 2, 16 - (leftEdge ? 2 : 0) - (rightEdge ? 2 : 0), 1, '#244A3A');
    c.rect(leftEdge ? 1 : 0, 13, 16 - (leftEdge ? 1 : 0) - (rightEdge ? 1 : 0), 2, '#B68659');
  };
  drawTile(sheet, T.CHALK_L, (c) => {
    chalkBase(c, true, false);
    // "DR" chalk strokes
    c.rect(5, 5, 1, 5, '#EAF2E8');
    c.rect(6, 5, 2, 1, '#EAF2E8');
    c.rect(6, 9, 2, 1, '#EAF2E8');
    c.rect(8, 6, 1, 3, '#EAF2E8');
    c.rect(11, 5, 1, 5, '#EAF2E8');
    c.rect(12, 5, 2, 1, '#EAF2E8');
    c.rect(12, 7, 2, 1, '#EAF2E8');
    c.px(14, 6, '#EAF2E8');
    c.px(14, 8, '#EAF2E8');
    c.px(14, 9, '#EAF2E8');
    c.rect(6, 13, 4, 1, '#FFFFFF');
  });
  drawTile(sheet, T.CHALK_ML, (c) => {
    chalkBase(c, false, false);
    // "EAM" chalk strokes
    c.rect(1, 5, 3, 1, '#EAF2E8');
    c.rect(1, 7, 2, 1, '#EAF2E8');
    c.rect(1, 9, 3, 1, '#EAF2E8');
    c.rect(1, 5, 1, 5, '#EAF2E8');
    c.rect(6, 6, 1, 4, '#EAF2E8');
    c.rect(8, 6, 1, 4, '#EAF2E8');
    c.px(7, 5, '#EAF2E8');
    c.rect(6, 8, 3, 1, '#EAF2E8');
    c.rect(11, 5, 1, 5, '#EAF2E8');
    c.px(12, 6, '#EAF2E8');
    c.px(13, 7, '#EAF2E8');
    c.px(14, 6, '#EAF2E8');
    c.rect(15, 5, 1, 5, '#EAF2E8');
  });
  drawTile(sheet, T.CHALK_MR, (c) => {
    chalkBase(c, false, false);
    // "BIG!" chalk strokes
    c.rect(2, 5, 1, 5, '#EAF2E8');
    c.rect(3, 5, 2, 1, '#EAF2E8');
    c.rect(3, 7, 2, 1, '#EAF2E8');
    c.rect(3, 9, 2, 1, '#EAF2E8');
    c.px(5, 6, '#EAF2E8');
    c.px(5, 8, '#EAF2E8');
    c.rect(7, 5, 1, 5, '#EAF2E8');
    c.rect(9, 5, 3, 1, '#EAF2E8');
    c.rect(9, 5, 1, 5, '#EAF2E8');
    c.rect(9, 9, 3, 1, '#EAF2E8');
    c.rect(11, 7, 1, 3, '#EAF2E8');
    c.rect(14, 5, 1, 3, '#EAF2E8');
    c.px(14, 9, '#EAF2E8');
  });
  drawTile(sheet, T.CHALK_R, (c) => {
    chalkBase(c, false, true);
    // Smiley doodle
    c.ellipse(8, 7.5, 4, 4, '#EAF2E8');
    c.ellipse(8, 7.5, 3, 3, '#2F5D4A');
    c.px(6, 6, '#EAF2E8');
    c.px(10, 6, '#EAF2E8');
    c.rect(7, 9, 3, 1, '#EAF2E8');
    c.px(6, 8, '#EAF2E8');
    c.px(10, 8, '#EAF2E8');
    c.rect(4, 13, 3, 1, '#F7C9D2');
  });

  drawTile(sheet, T.WALL_CLOCK, (c) => {
    c.rect(0, 0, 16, 16, '#F2E5D2');
    c.ellipse(8, 8, 6, 6, '#2B3652');
    c.ellipse(8, 8, 4.6, 4.6, '#FFFDF9');
    c.line(8, 8, 8, 5, '#2B3652');
    c.line(8, 8, 10, 9, '#2B3652');
  });

  drawTile(sheet, T.BULLETIN_L, (c) => {
    c.rect(0, 0, 16, 16, '#F2E5D2');
    c.rect(1, 2, 15, 12, '#8A5D38');
    c.rect(2, 3, 14, 10, '#CE9F6E');
    c.rect(4, 4, 5, 4, '#FFFFFF');
    c.px(6, 4, '#D2434E');
    c.rect(10, 5, 5, 5, '#F8CCD5');
    c.px(12, 5, '#D2434E');
  });

  drawTile(sheet, T.BULLETIN_R, (c) => {
    c.rect(0, 0, 16, 16, '#F2E5D2');
    c.rect(0, 2, 15, 12, '#8A5D38');
    c.rect(0, 3, 14, 10, '#CE9F6E');
    c.rect(2, 4, 5, 5, '#FFF1A8');
    c.px(4, 4, '#2B3652');
    c.rect(8, 6, 5, 5, '#CFE8CA');
    c.px(10, 6, '#D2434E');
  });

  drawTile(sheet, T.TEACHER_DESK_L, (c) => {
    c.rect(1, 2, 15, 10, '#BA8350');
    c.rect(1, 2, 15, 2, '#D39B67');
    c.rect(1, 12, 15, 4, '#8A5A32');
    c.rect(4, 4, 5, 5, '#FFFFFF');
    c.rect(5, 5, 3, 1, '#9BA4B5');
    c.rect(5, 7, 3, 1, '#9BA4B5');
  });

  drawTile(sheet, T.TEACHER_DESK_R, (c) => {
    c.rect(0, 2, 15, 10, '#BA8350');
    c.rect(0, 2, 15, 2, '#D39B67');
    c.rect(0, 12, 15, 4, '#8A5A32');
    c.rect(5, 4, 6, 3, '#D2434E');
    c.rect(6, 7, 6, 3, '#3E6BB0');
    c.rect(1, 5, 3, 3, '#FFF6EC');
  });

  const drawDesk = (c: PixelCanvas, highlight: boolean) => {
    c.rect(1, 1, 14, 9, highlight ? '#E3B982' : '#D4A871');
    c.rect(1, 1, 14, 2, highlight ? '#F3CFA0' : '#E5BE8A');
    c.rect(1, 10, 14, 3, '#A67746');
    c.rect(2, 13, 2, 3, '#6F7582');
    c.rect(12, 13, 2, 3, '#6F7582');
    if (highlight) {
      // Open notebook on player's desk
      c.rect(4, 3, 7, 5, '#FFFDF9');
      c.rect(7, 3, 1, 5, '#C8D0DC');
      c.px(12, 4, '#EE8FA3');
    }
  };
  drawTile(sheet, T.STUDENT_DESK, (c) => drawDesk(c, false));
  drawTile(sheet, T.PLAYER_DESK, (c) => drawDesk(c, true));

  drawTile(sheet, T.STUDENT_CHAIR, (c) => {
    c.rect(4, 2, 8, 6, '#B88753');
    c.rect(4, 2, 8, 2, '#CE9E69');
    c.rect(4, 8, 8, 4, '#8C6038');
    c.rect(5, 12, 1, 3, '#6F7582');
    c.rect(10, 12, 1, 3, '#6F7582');
  });

  drawTile(sheet, T.BOOKSHELF_TOP, (c) => {
    c.rect(1, 0, 14, 16, '#7E5432');
    c.rect(2, 2, 12, 13, '#56371E');
    const cols = ['#D2434E', '#3E6BB0', '#E2B85C', '#4F8F4A', '#EE8FA3', '#6A5AA3'];
    for (const sy of [3, 9]) {
      let x = 2;
      cols.forEach((col, k) => {
        const w = 2;
        if (x + w <= 14) c.rect(x, sy, w, 5, col);
        x += w + (k % 2 === 0 ? 0 : 0);
      });
      c.rect(2, sy + 5, 12, 1, '#7E5432');
    }
  });

  drawTile(sheet, T.BOOKSHELF_BOT, (c) => {
    c.rect(1, 0, 14, 15, '#7E5432');
    c.rect(2, 1, 12, 11, '#56371E');
    const cols = ['#4F8F4A', '#EE8FA3', '#3E6BB0', '#D2434E', '#E2B85C', '#7F9BB3'];
    for (const sy of [2, 7]) {
      cols.forEach((col, k) => c.rect(2 + k * 2, sy, 2, 4, col));
      c.rect(2, sy + 4, 12, 1, '#7E5432');
    }
    c.rect(1, 14, 14, 2, '#5E3D22');
  });

  drawTile(sheet, T.LOCKER_TOP, (c) => {
    c.rect(0, 0, 16, 16, '#6E7D94');
    c.rect(1, 1, 6, 14, '#8A9AB0');
    c.rect(9, 1, 6, 14, '#8A9AB0');
    c.rect(2, 3, 4, 1, '#5A687D');
    c.rect(2, 5, 4, 1, '#5A687D');
    c.rect(10, 3, 4, 1, '#5A687D');
    c.rect(10, 5, 4, 1, '#5A687D');
  });

  drawTile(sheet, T.LOCKER_BOT, (c) => {
    c.rect(0, 0, 16, 16, '#6E7D94');
    c.rect(1, 0, 6, 14, '#8A9AB0');
    c.rect(9, 0, 6, 14, '#8A9AB0');
    c.px(5, 5, '#2B3652');
    c.px(13, 5, '#2B3652');
    c.rect(0, 14, 16, 2, '#546175');
  });

  drawTile(sheet, T.PLANT, (c) => {
    c.rect(4, 10, 8, 5, '#C0683F');
    c.rect(3, 9, 10, 2, '#D88158');
    c.ellipse(8, 6, 5, 4.5, '#4F8F4A');
    c.ellipse(5, 7, 3, 3, '#3E7A3A');
    c.ellipse(11, 7, 3, 3, '#3E7A3A');
    c.ellipse(8, 4, 3, 2.5, '#6FB05F');
  });

  // ---------------- Row 3: Library, Cafeteria & Rooftop ----------------
  drawTile(sheet, T.STUDY_TABLE_L, (c) => {
    c.rect(1, 2, 15, 11, '#A9784A');
    c.rect(1, 2, 15, 2, '#C28F5E');
    c.rect(1, 13, 15, 3, '#7C5330');
    c.rect(4, 5, 7, 5, '#FFFDF9');
    c.rect(7, 5, 1, 5, '#B8C2D0');
  });

  drawTile(sheet, T.STUDY_TABLE_R, (c) => {
    c.rect(0, 2, 15, 11, '#A9784A');
    c.rect(0, 2, 15, 2, '#C28F5E');
    c.rect(0, 13, 15, 3, '#7C5330');
    c.rect(4, 4, 5, 4, '#2F5D4A');
    c.rect(10, 6, 3, 4, '#E2B85C');
  });

  const counterTile = (c: PixelCanvas, content: 'left' | 'mid' | 'right') => {
    c.rect(0, 1, 16, 11, '#E6D6BE');
    c.rect(0, 1, 16, 2, '#F7EFE2');
    c.rect(0, 12, 16, 4, '#9E734B');
    if (content === 'left') {
      c.rect(2, 4, 12, 6, '#BFE0F0');
      c.rect(3, 6, 4, 3, '#E8BA75');
      c.rect(9, 6, 4, 3, '#EE8FA3');
    } else if (content === 'mid') {
      c.rect(2, 4, 12, 6, '#BFE0F0');
      c.rect(3, 6, 3, 3, '#FFFFFF');
      c.rect(7, 6, 3, 3, '#6FCF6A');
      c.rect(11, 6, 3, 3, '#E2B85C');
    } else {
      c.rect(4, 4, 8, 6, '#2B3652');
      c.rect(5, 5, 6, 3, '#6FCF6A');
    }
  };
  drawTile(sheet, T.CAFE_COUNTER_L, (c) => counterTile(c, 'left'));
  drawTile(sheet, T.CAFE_COUNTER_M, (c) => counterTile(c, 'mid'));
  drawTile(sheet, T.CAFE_COUNTER_R, (c) => counterTile(c, 'right'));

  drawTile(sheet, T.CAFE_TABLE, (c) => {
    c.rect(1, 1, 14, 11, '#E9D6BD');
    c.rect(1, 1, 14, 2, '#FAF1E4');
    c.rect(1, 12, 14, 3, '#BA9C78');
    c.rect(2, 15, 2, 1, '#6F7582');
    c.rect(12, 15, 2, 1, '#6F7582');
  });

  drawTile(sheet, T.CAFE_STOOL, (c) => {
    c.ellipse(8, 8, 4.5, 4, '#D9A772');
    c.ellipse(8, 7, 3.5, 2.8, '#ECC18D');
  });

  drawTile(sheet, T.VENDING_TOP, (c) => {
    c.rect(1, 0, 14, 16, '#4874A8');
    c.rect(2, 1, 12, 14, '#5A89BF');
    c.rect(3, 3, 10, 9, '#E8F4FA');
    const cans = ['#EE8FA3', '#6FCF6A', '#E2B85C', '#4874A8'];
    cans.forEach((col, i) => {
      c.rect(4 + i * 2, 4, 2, 3, col);
      c.rect(4 + i * 2, 8, 2, 3, cans[(i + 2) % 4]!);
    });
  });

  drawTile(sheet, T.VENDING_BOT, (c) => {
    c.rect(1, 0, 14, 15, '#4874A8');
    c.rect(2, 0, 12, 13, '#5A89BF');
    c.rect(3, 4, 10, 6, '#2B3652');
    c.rect(11, 1, 2, 2, '#E2B85C');
    c.rect(1, 14, 14, 2, '#2B3652');
  });

  drawTile(sheet, T.BENCH_L, (c) => {
    c.rect(1, 4, 15, 3, '#B7814D');
    c.rect(1, 8, 15, 4, '#C8925C');
    c.rect(2, 12, 2, 3, '#5A6070');
  });

  drawTile(sheet, T.BENCH_R, (c) => {
    c.rect(0, 4, 15, 3, '#B7814D');
    c.rect(0, 8, 15, 4, '#C8925C');
    c.rect(12, 12, 2, 3, '#5A6070');
  });

  drawTile(sheet, T.NOTICE_BOARD, (c) => {
    c.rect(1, 1, 14, 11, '#8A5D38');
    c.rect(2, 2, 12, 9, '#D3A675');
    c.rect(3, 3, 4, 4, '#FFFFFF');
    c.rect(8, 4, 5, 4, '#FAD2DC');
    c.rect(3, 12, 2, 4, '#70492A');
    c.rect(11, 12, 2, 4, '#70492A');
  });

  drawTile(sheet, T.TRASH_BIN, (c) => {
    c.rect(3, 4, 10, 11, '#7D899B');
    c.rect(2, 2, 12, 3, '#596475');
    c.rect(5, 6, 6, 7, '#6A7688');
  });

  drawTile(sheet, T.SHRUB, (c) => {
    c.ellipse(8, 10, 7, 5, '#3E7A3A');
    c.ellipse(6, 8, 5, 4, '#4F8F4A');
    c.ellipse(10, 8, 5, 4, '#4F8F4A');
    c.ellipse(8, 6, 4, 3, '#6FB05F');
    c.px(5, 6, '#F7BAC8');
    c.px(11, 8, '#F7BAC8');
  });

  drawTile(sheet, T.BLEACHER_L, (c) => {
    c.rect(1, 2, 15, 3, '#D2D7E0');
    c.rect(1, 6, 15, 3, '#B8C0CE');
    c.rect(1, 10, 15, 3, '#9BA5B6');
    c.rect(2, 13, 2, 3, '#5A6070');
  });

  drawTile(sheet, T.BLEACHER_R, (c) => {
    c.rect(0, 2, 15, 3, '#D2D7E0');
    c.rect(0, 6, 15, 3, '#B8C0CE');
    c.rect(0, 10, 15, 3, '#9BA5B6');
    c.rect(12, 13, 2, 3, '#5A6070');
  });

  // ---------------- Row 4: Trees, Gate & Overlays ----------------
  const drawBigTree = (isSakura: boolean, tl: number, tr: number, bl: number, br: number) => {
    const big = new PixelCanvas(32, 32);
    const dark = isSakura ? '#D7738B' : '#397036';
    const mid = isSakura ? '#F1A6B8' : '#4F8F4A';
    const light = isSakura ? '#FAD0DA' : '#74B568';
    // trunk
    big.rect(13, 18, 6, 12, '#7D5435');
    big.rect(14, 18, 2, 12, '#966844');
    big.ellipse(16, 29, 8, 2.5, alpha('#2B3652', 55));
    // canopy
    big.ellipse(16, 13, 13, 10, dark);
    big.ellipse(12, 11, 9, 8, mid);
    big.ellipse(20, 11, 9, 8, mid);
    big.ellipse(16, 8, 10, 7, mid);
    big.ellipse(13, 7, 6, 4.5, light);
    big.ellipse(20, 8, 5, 4, light);
    if (isSakura) {
      for (const [x, y] of [
        [8, 14],
        [15, 11],
        [23, 13],
        [11, 6],
        [19, 6],
      ] as Array<[number, number]>) {
        big.px(x, y, '#FFF2F5');
      }
    }
    const copyQuad = (gid: number, qx: number, qy: number) => {
      drawTile(sheet, gid, (c) => {
        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            c.px(x, y, big.get(qx + x, qy + y));
          }
        }
      });
    };
    copyQuad(tl, 0, 0);
    copyQuad(tr, 16, 0);
    copyQuad(bl, 0, 16);
    copyQuad(br, 16, 16);
  };
  drawBigTree(true, T.SAKURA_TL, T.SAKURA_TR, T.SAKURA_BL, T.SAKURA_BR);
  drawBigTree(false, T.TREE_TL, T.TREE_TR, T.TREE_BL, T.TREE_BR);

  drawTile(sheet, T.GATE_PILLAR, (c) => {
    c.rect(2, 1, 12, 15, '#D2C2AA');
    c.rect(1, 0, 14, 3, '#E5D8C5');
    c.rect(3, 4, 10, 11, '#BFA98C');
    c.rect(5, 6, 6, 4, '#2B3652');
    c.rect(6, 7, 4, 2, '#FFF6EC');
  });

  drawTile(sheet, T.GATE_BARS, (c) => {
    c.rect(0, 4, 16, 2, '#3A455C');
    c.rect(0, 12, 16, 2, '#3A455C');
    for (let x = 2; x < 16; x += 4) {
      c.rect(x, 2, 2, 13, '#4E5C78');
    }
  });

  drawTile(sheet, T.BRICK_FENCE, (c) => {
    c.rect(0, 2, 16, 2, '#E5D8C5');
    c.rect(0, 4, 16, 12, '#C2A88B');
    for (let y = 4; y < 16; y += 4) {
      c.rect(0, y, 16, 1, '#A48A6D');
      c.rect(((y / 4) % 2) * 4 + 2, y, 1, 4, '#A48A6D');
    }
  });

  drawTile(sheet, T.SKY_ROOF, (c) => {
    for (let y = 0; y < 16; y++) {
      c.rect(0, y, 16, 1, y < 8 ? '#A6D4EE' : '#BFE2F5');
    }
    c.ellipse(10, 6, 4, 2, '#FFFFFF');
  });

  drawTile(sheet, T.SUNBEAM, (c) => {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        c.px(x, y, alpha('#FFF5D6', 44));
      }
    }
  });

  drawTile(sheet, T.DOOR_MAT, (c) => {
    c.rect(1, 2, 14, 12, '#A76A54');
    c.rect(2, 3, 12, 10, '#C48169');
    c.rect(3, 5, 10, 1, shade('#C48169', -0.15));
    c.rect(3, 10, 10, 1, shade('#C48169', -0.15));
  });

  drawTile(sheet, T.LIB_COUNTER, (c) => {
    c.rect(0, 1, 16, 11, '#8C5E3B');
    c.rect(0, 1, 16, 2, '#A8754C');
    c.rect(0, 12, 16, 4, '#69442A');
    c.rect(4, 4, 7, 5, '#FFFDF9');
    c.rect(12, 5, 2, 4, '#2B3652');
  });

  sheet.savePNG(outFile);
  console.log(`Generated tileset: ${path.relative(process.cwd(), outFile)}`);
}
