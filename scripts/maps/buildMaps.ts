import fs from 'node:fs';
import path from 'node:path';
import {
  COLLIDING_TILES,
  T,
  TILESET_COLS,
  TILESET_ROWS,
  TILE_SIZE,
} from '../art/tiles/tilesetSpec';

interface MapObject {
  id: number;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  properties?: Array<{ name: string; type: string; value: string | number | boolean }>;
}

interface TiledLayer {
  id: number;
  name: string;
  type: 'tilelayer' | 'objectgroup';
  visible: boolean;
  opacity: number;
  x: number;
  y: number;
  width?: number;
  height?: number;
  data?: number[];
  draworder?: string;
  objects?: MapObject[];
}

class MapBuilder {
  readonly width: number;
  readonly height: number;
  readonly ground: number[];
  readonly walls: number[];
  readonly decor: number[];
  readonly above: number[];
  readonly spawns: MapObject[] = [];
  readonly doors: MapObject[] = [];
  readonly interactables: MapObject[] = [];
  readonly npcSpots: MapObject[] = [];
  private nextObjId = 1;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    const len = width * height;
    this.ground = new Array<number>(len).fill(0);
    this.walls = new Array<number>(len).fill(0);
    this.decor = new Array<number>(len).fill(0);
    this.above = new Array<number>(len).fill(0);
  }

  private setLayer(layer: number[], x: number, y: number, gid: number): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    layer[y * this.width + x] = gid;
  }

  fillGround(gid: number, altGid?: number): void {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        this.setLayer(this.ground, x, y, altGid && (x + y) % 2 === 1 ? altGid : gid);
      }
    }
  }

  rectGround(x: number, y: number, w: number, h: number, gid: number): void {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        this.setLayer(this.ground, i, j, gid);
      }
    }
  }

  wall(x: number, y: number, gid: number): void {
    this.setLayer(this.walls, x, y, gid);
  }

  rectWall(x: number, y: number, w: number, h: number, gid: number): void {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        this.setLayer(this.walls, i, j, gid);
      }
    }
  }

  dec(x: number, y: number, gid: number): void {
    this.setLayer(this.decor, x, y, gid);
  }

  ov(x: number, y: number, gid: number): void {
    this.setLayer(this.above, x, y, gid);
  }

  tree(x: number, y: number, sakura: boolean): void {
    if (sakura) {
      this.ov(x, y, T.SAKURA_TL);
      this.ov(x + 1, y, T.SAKURA_TR);
      this.dec(x, y + 1, T.SAKURA_BL);
      this.dec(x + 1, y + 1, T.SAKURA_BR);
    } else {
      this.ov(x, y, T.TREE_TL);
      this.ov(x + 1, y, T.TREE_TR);
      this.dec(x, y + 1, T.TREE_BL);
      this.dec(x + 1, y + 1, T.TREE_BR);
    }
  }

  roomShell(): void {
    for (let x = 0; x < this.width; x++) {
      this.wall(x, 0, T.WALL_TOP);
      this.wall(x, 1, T.WALL_LOWER);
      this.wall(x, this.height - 1, T.WALL_SIDE);
    }
    for (let y = 2; y < this.height - 1; y++) {
      this.wall(0, y, T.WALL_SIDE);
      this.wall(this.width - 1, y, T.WALL_SIDE);
    }
  }

  addSpawn(name: string, tx: number, ty: number, facing = 'down'): void {
    this.spawns.push({
      id: this.nextObjId++,
      name,
      type: 'spawn',
      x: tx * TILE_SIZE + TILE_SIZE / 2,
      y: ty * TILE_SIZE + TILE_SIZE / 2,
      width: TILE_SIZE,
      height: TILE_SIZE,
      properties: [{ name: 'facing', type: 'string', value: facing }],
    });
  }

  addDoor(
    name: string,
    tx: number,
    ty: number,
    wTiles: number,
    hTiles: number,
    targetLocation: string,
    targetSpawn: string,
    label: string,
  ): void {
    this.doors.push({
      id: this.nextObjId++,
      name,
      type: 'door',
      x: tx * TILE_SIZE,
      y: ty * TILE_SIZE,
      width: wTiles * TILE_SIZE,
      height: hTiles * TILE_SIZE,
      properties: [
        { name: 'targetLocation', type: 'string', value: targetLocation },
        { name: 'targetSpawn', type: 'string', value: targetSpawn },
        { name: 'label', type: 'string', value: label },
      ],
    });
  }

  addInteractable(
    name: string,
    tx: number,
    ty: number,
    wTiles: number,
    hTiles: number,
    opts: {
      kind: 'activity' | 'inspect' | 'shop' | 'gate';
      label: string;
      activityIds?: string[];
      inspectText?: string;
    },
  ): void {
    const props: Array<{ name: string; type: string; value: string | number | boolean }> = [
      { name: 'kind', type: 'string', value: opts.kind },
      { name: 'label', type: 'string', value: opts.label },
    ];
    if (opts.activityIds?.length) {
      props.push({ name: 'activityIds', type: 'string', value: opts.activityIds.join(',') });
    }
    if (opts.inspectText) {
      props.push({ name: 'inspectText', type: 'string', value: opts.inspectText });
    }
    this.interactables.push({
      id: this.nextObjId++,
      name,
      type: 'interactable',
      x: tx * TILE_SIZE,
      y: ty * TILE_SIZE,
      width: wTiles * TILE_SIZE,
      height: hTiles * TILE_SIZE,
      properties: props,
    });
  }

  addNpcSpot(name: string, tx: number, ty: number, facing = 'down'): void {
    this.npcSpots.push({
      id: this.nextObjId++,
      name,
      type: 'npcSpot',
      x: tx * TILE_SIZE + TILE_SIZE / 2,
      y: ty * TILE_SIZE + TILE_SIZE / 2,
      width: TILE_SIZE,
      height: TILE_SIZE,
      properties: [{ name: 'facing', type: 'string', value: facing }],
    });
  }

  toTiledJSON() {
    const tileProps = Array.from(COLLIDING_TILES).map((gid) => ({
      id: gid - 1,
      properties: [{ name: 'collides', type: 'bool', value: true }],
    }));

    const layers: TiledLayer[] = [
      {
        id: 1,
        name: 'ground',
        type: 'tilelayer',
        visible: true,
        opacity: 1,
        x: 0,
        y: 0,
        width: this.width,
        height: this.height,
        data: this.ground,
      },
      {
        id: 2,
        name: 'walls',
        type: 'tilelayer',
        visible: true,
        opacity: 1,
        x: 0,
        y: 0,
        width: this.width,
        height: this.height,
        data: this.walls,
      },
      {
        id: 3,
        name: 'decor',
        type: 'tilelayer',
        visible: true,
        opacity: 1,
        x: 0,
        y: 0,
        width: this.width,
        height: this.height,
        data: this.decor,
      },
      {
        id: 4,
        name: 'above',
        type: 'tilelayer',
        visible: true,
        opacity: 1,
        x: 0,
        y: 0,
        width: this.width,
        height: this.height,
        data: this.above,
      },
      {
        id: 5,
        name: 'spawns',
        type: 'objectgroup',
        visible: true,
        opacity: 1,
        x: 0,
        y: 0,
        draworder: 'topdown',
        objects: this.spawns,
      },
      {
        id: 6,
        name: 'doors',
        type: 'objectgroup',
        visible: true,
        opacity: 1,
        x: 0,
        y: 0,
        draworder: 'topdown',
        objects: this.doors,
      },
      {
        id: 7,
        name: 'interactables',
        type: 'objectgroup',
        visible: true,
        opacity: 1,
        x: 0,
        y: 0,
        draworder: 'topdown',
        objects: this.interactables,
      },
      {
        id: 8,
        name: 'npcSpots',
        type: 'objectgroup',
        visible: true,
        opacity: 1,
        x: 0,
        y: 0,
        draworder: 'topdown',
        objects: this.npcSpots,
      },
    ];

    return {
      compressionlevel: -1,
      height: this.height,
      width: this.width,
      infinite: false,
      orientation: 'orthogonal',
      renderorder: 'right-down',
      tiledversion: '1.11.0',
      tileheight: TILE_SIZE,
      tilewidth: TILE_SIZE,
      type: 'map',
      version: '1.10',
      nextlayerid: 9,
      nextobjectid: this.nextObjId,
      tilesets: [
        {
          columns: TILESET_COLS,
          firstgid: 1,
          image: '../tilesets/school.png',
          imageheight: TILESET_ROWS * TILE_SIZE,
          imagewidth: TILESET_COLS * TILE_SIZE,
          margin: 0,
          name: 'school',
          spacing: 0,
          tilecount: TILESET_COLS * TILESET_ROWS,
          tileheight: TILE_SIZE,
          tilewidth: TILE_SIZE,
          tiles: tileProps,
        },
      ],
      layers,
    };
  }
}

// ================================================================ 1. ENTRANCE
function buildEntrance() {
  const m = new MapBuilder(24, 16);
  m.fillGround(T.GRASS, T.GRASS_PETALS);

  // School exterior building across top rows
  for (let x = 0; x < 24; x++) {
    m.wall(x, 0, T.EXT_WALL_TOP);
    m.wall(x, 1, T.EXT_WALL_BRICK);
    m.wall(x, 2, T.EXT_WALL_BRICK);
  }
  // Double entrance doors at x=9..10, y=2
  m.wall(9, 2, T.DOOR_DOUBLE_L);
  m.wall(10, 2, T.DOOR_DOUBLE_R);
  m.rectGround(9, 3, 2, 1, T.DOOR_MAT);

  // Stone walkway from school doors to gate
  m.rectGround(8, 3, 4, 10, T.STONE_PATH);
  m.rectGround(4, 7, 10, 2, T.STONE_PATH);

  // Running track corner (sports area for Kaito!) on right side
  m.rectGround(15, 5, 8, 7, T.TRACK_LANE);
  m.rectGround(15, 8, 8, 1, T.TRACK_LINE);
  m.dec(17, 4, T.BLEACHER_L);
  m.dec(18, 4, T.BLEACHER_R);
  m.dec(20, 4, T.BLEACHER_L);
  m.dec(21, 4, T.BLEACHER_R);

  // Bottom road & brick fence with school gate
  m.rectGround(0, 14, 24, 2, T.ROAD);
  m.rectGround(8, 14, 4, 2, T.CROSSWALK);
  for (let x = 0; x < 24; x++) {
    if (x < 7 || x > 12) {
      m.wall(x, 13, T.BRICK_FENCE);
    }
  }
  m.wall(7, 13, T.GATE_PILLAR);
  m.wall(12, 13, T.GATE_PILLAR);
  m.dec(8, 13, T.GATE_BARS);
  m.dec(11, 13, T.GATE_BARS);
  m.rectGround(8, 13, 4, 1, T.STONE_PATH);

  // Trees, shrubs, notice board, bench
  m.tree(1, 3, true);
  m.tree(4, 3, true);
  m.tree(1, 8, true);
  m.tree(21, 10, false);
  m.dec(6, 4, T.SHRUB);
  m.dec(13, 4, T.SHRUB);
  m.dec(6, 11, T.SHRUB);
  m.dec(13, 11, T.SHRUB);
  m.dec(13, 6, T.NOTICE_BOARD);
  m.dec(3, 6, T.BENCH_L);
  m.dec(4, 6, T.BENCH_R);

  // Spawns
  m.addSpawn('default', 9, 11, 'up');
  m.addSpawn('from_hallway', 9, 4, 'down');

  // Doors
  m.addDoor('door_to_hallway', 9, 2, 2, 1, 'hallway', 'from_entrance', 'Enter School Hallway');

  // Interactables
  m.addInteractable('school_gate', 8, 12, 4, 2, {
    kind: 'gate',
    label: 'Leave School / Go Home',
  });
  m.addInteractable('sports_track', 16, 6, 5, 4, {
    kind: 'activity',
    label: 'Sports Track',
    activityIds: ['sports_training'],
  });
  m.addInteractable('campus_notice', 13, 6, 1, 1, {
    kind: 'inspect',
    label: 'Read Campus Notice Board',
    inspectText:
      'Sakura Academy Bulletin: The Annual Sakura Festival takes place on Day 7! Join preparation sessions in Classroom 2-A after school on Days 4–6.',
  });

  // NPC spots
  m.addNpcSpot('arrival_yuki', 11, 9, 'left');
  m.addNpcSpot('arrival_aiko', 7, 8, 'right');
  m.addNpcSpot('arrival_ren', 5, 9, 'down');
  m.addNpcSpot('arrival_kaito', 13, 9, 'left');
  m.addNpcSpot('sports_kaito', 18, 7, 'left');
  m.addNpcSpot('leaving_aiko', 8, 10, 'down');
  m.addNpcSpot('leaving_yuki', 11, 10, 'down');
  m.addNpcSpot('leaving_ren', 6, 10, 'down');
  m.addNpcSpot('leaving_kaito', 13, 10, 'down');
  m.addNpcSpot('door_exit', 9, 3, 'up');

  return m.toTiledJSON();
}

// ================================================================ 2. HALLWAY
function buildHallway() {
  const m = new MapBuilder(26, 12);
  m.fillGround(T.HALL_FLOOR, T.HALL_FLOOR_ALT);
  m.roomShell();

  // Windows along back wall
  for (const x of [3, 4, 15, 16]) {
    m.wall(x, 0, T.WINDOW_BACK);
  }
  // Lockers along top wall
  for (let x = 6; x <= 11; x++) {
    m.wall(x, 0, T.LOCKER_TOP);
    m.wall(x, 1, T.LOCKER_BOT);
  }
  // Bulletin board & clock
  m.wall(13, 0, T.BULLETIN_L);
  m.wall(14, 0, T.BULLETIN_R);
  m.wall(18, 0, T.WALL_CLOCK);

  // Stairs up to rooftop (top right: x=20..21, y=1..2)
  m.wall(20, 1, T.STAIRS_UP);
  m.wall(21, 1, T.STAIRS_UP);
  m.dec(20, 2, T.STAIRS_UP);
  m.dec(21, 2, T.STAIRS_UP);

  // Left door -> Library (x=0, y=4..5)
  m.wall(0, 4, T.DOOR_SLIDE_TOP);
  m.wall(0, 5, T.DOOR_SLIDE_BOT);
  m.rectGround(1, 4, 1, 2, T.DOOR_MAT);

  // Lower-left door -> Cafeteria (x=0, y=8..9)
  m.wall(0, 8, T.DOOR_SLIDE_TOP);
  m.wall(0, 9, T.DOOR_SLIDE_BOT);
  m.rectGround(1, 8, 1, 2, T.DOOR_MAT);

  // Right door -> Classroom 2-A (x=25, y=5..6)
  m.wall(25, 5, T.DOOR_SLIDE_TOP);
  m.wall(25, 6, T.DOOR_SLIDE_BOT);
  m.rectGround(24, 5, 1, 2, T.DOOR_MAT);

  // Bottom center double doors -> Entrance (x=12..13, y=11)
  m.wall(12, 11, T.DOOR_DOUBLE_L);
  m.wall(13, 11, T.DOOR_DOUBLE_R);
  m.rectGround(12, 10, 2, 1, T.DOOR_MAT);

  // Plants & benches
  m.dec(2, 2, T.PLANT);
  m.dec(23, 2, T.PLANT);
  m.dec(5, 10, T.BENCH_L);
  m.dec(6, 10, T.BENCH_R);
  m.dec(18, 10, T.TRASH_BIN);

  // Spawns
  m.addSpawn('default', 12, 9, 'up');
  m.addSpawn('from_entrance', 12, 9, 'up');
  m.addSpawn('from_library', 2, 5, 'right');
  m.addSpawn('from_cafeteria', 2, 9, 'right');
  m.addSpawn('from_classroom', 23, 6, 'left');
  m.addSpawn('from_rooftop', 20, 4, 'down');

  // Doors
  m.addDoor('door_to_entrance', 12, 10, 2, 2, 'entrance', 'from_hallway', 'Go to School Entrance');
  m.addDoor('door_to_library', 0, 4, 2, 2, 'library', 'from_hallway', 'Enter Library');
  m.addDoor('door_to_cafeteria', 0, 8, 2, 2, 'cafeteria', 'from_hallway', 'Enter Cafeteria');
  m.addDoor('door_to_classroom', 24, 5, 2, 2, 'classroom', 'from_hallway', 'Enter Classroom 2-A');
  m.addDoor('door_to_rooftop', 20, 1, 2, 2, 'rooftop', 'from_hallway', 'Go up to Rooftop');

  // Interactables
  m.addInteractable('hall_bulletin', 13, 1, 2, 2, {
    kind: 'activity',
    label: 'Hallway Notice Board',
    activityIds: ['explore_school'],
  });
  m.addInteractable('hall_lockers', 7, 1, 4, 2, {
    kind: 'inspect',
    label: 'Inspect Student Lockers',
    inspectText: 'Neatly lined student lockers. Yours has a fresh name tag for Class 2-A.',
  });

  // NPC spots
  m.addNpcSpot('hall_center', 12, 5, 'down');
  m.addNpcSpot('hall_west', 6, 6, 'right');
  m.addNpcSpot('hall_east', 18, 6, 'left');
  m.addNpcSpot('door_exit', 12, 9, 'down');

  return m.toTiledJSON();
}

// ================================================================ 3. CLASSROOM
function buildClassroom() {
  const m = new MapBuilder(20, 14);
  m.fillGround(T.WOOD_FLOOR, T.WOOD_FLOOR_ALT);
  m.roomShell();

  // Tall sunlit windows on left wall
  for (const y of [3, 4, 6, 7, 9, 10]) {
    m.wall(0, y, T.WINDOW_LEFT);
    // Warm sunlight shafts on the floor (above layer)
    m.ov(1, y, T.SUNBEAM);
    m.ov(2, y, T.SUNBEAM);
    m.ov(3, y + 1, T.SUNBEAM);
  }
  // Back wall: windows, chalkboard ("Dream Big!"), clock, bulletin board
  m.wall(2, 0, T.WINDOW_BACK);
  m.wall(3, 0, T.WINDOW_BACK);
  m.wall(6, 0, T.WALL_CLOCK);
  m.wall(8, 0, T.CHALK_L);
  m.wall(9, 0, T.CHALK_ML);
  m.wall(10, 0, T.CHALK_MR);
  m.wall(11, 0, T.CHALK_R);
  m.wall(14, 0, T.BULLETIN_L);
  m.wall(15, 0, T.BULLETIN_R);

  // Sliding door on right wall -> Hallway (x=19, y=4..5)
  m.wall(19, 4, T.DOOR_SLIDE_TOP);
  m.wall(19, 5, T.DOOR_SLIDE_BOT);
  m.rectGround(18, 4, 1, 2, T.DOOR_MAT);

  // Teacher's desk
  m.dec(9, 3, T.TEACHER_DESK_L);
  m.dec(10, 3, T.TEACHER_DESK_R);

  // Bookshelf & potted plants
  m.dec(17, 1, T.BOOKSHELF_TOP);
  m.dec(17, 2, T.BOOKSHELF_BOT);
  m.dec(1, 2, T.PLANT);
  m.dec(17, 11, T.PLANT);

  // Student desks & chairs (3 rows x 4 columns)
  const cols = [4, 8, 12, 15];
  const rows = [6, 9, 11];
  for (const ry of rows) {
    for (const cx of cols) {
      // Player's desk is row 9, col 8 (highlighted with open notebook)
      m.dec(cx, ry, cx === 8 && ry === 9 ? T.PLAYER_DESK : T.STUDENT_DESK);
      m.dec(cx, ry + 1, T.STUDENT_CHAIR);
    }
  }

  // Spawns
  m.addSpawn('default', 17, 5, 'left');
  m.addSpawn('from_hallway', 17, 5, 'left');

  // Doors
  m.addDoor('door_to_hallway', 18, 4, 2, 2, 'hallway', 'from_classroom', 'Exit to Hallway');

  // Interactables
  m.addInteractable('player_desk', 7, 8, 3, 3, {
    kind: 'activity',
    label: 'Your Desk (Class & Activities)',
    activityIds: ['attend_class', 'do_assignment', 'festival_prep'],
  });
  m.addInteractable('blackboard', 8, 1, 4, 2, {
    kind: 'inspect',
    label: 'Read Blackboard',
    inspectText:
      '"Dream Big! :)" — Written neatly in Ms. Sakura\'s handwriting, alongside today\'s lesson schedule.',
  });
  m.addInteractable('class_bookshelf', 16, 2, 2, 2, {
    kind: 'inspect',
    label: 'Check Classroom Bookshelf',
    inspectText: 'Reference textbooks, class dictionaries, and a neatly organized roster by Aiko.',
  });

  // NPC spots
  m.addNpcSpot('teacher_spot', 10, 2, 'down');
  m.addNpcSpot('aiko_desk', 12, 5, 'down');
  m.addNpcSpot('yuki_desk', 6, 5, 'right');
  m.addNpcSpot('ren_desk', 4, 8, 'up');
  m.addNpcSpot('kaito_desk', 15, 8, 'up');
  m.addNpcSpot('classmate_a', 4, 7, 'up');
  m.addNpcSpot('classmate_b', 12, 10, 'up');
  m.addNpcSpot('door_exit', 17, 5, 'right');

  return m.toTiledJSON();
}

// ================================================================ 4. LIBRARY
function buildLibrary() {
  const m = new MapBuilder(20, 14);
  m.fillGround(T.WOOD_FLOOR, T.WOOD_FLOOR_ALT);
  m.roomShell();

  // Warm reading carpet in center
  m.rectGround(4, 4, 11, 7, T.LIB_CARPET_BORDER);
  m.rectGround(5, 5, 9, 5, T.LIB_CARPET);

  // Back wall windows + tall bookshelves
  m.wall(9, 0, T.WINDOW_BACK);
  m.wall(10, 0, T.WINDOW_BACK);
  for (const x of [2, 3, 4, 5, 13, 14, 15, 16]) {
    m.dec(x, 1, T.BOOKSHELF_TOP);
    m.dec(x, 2, T.BOOKSHELF_BOT);
  }
  // Left bookshelves
  for (const y of [4, 7, 10]) {
    m.dec(1, y, T.BOOKSHELF_TOP);
    m.dec(1, y + 1, T.BOOKSHELF_BOT);
  }

  // Librarian counter top-left
  m.dec(6, 3, T.LIB_COUNTER);
  m.dec(7, 3, T.LIB_COUNTER);

  // Study tables
  m.dec(6, 6, T.STUDY_TABLE_L);
  m.dec(7, 6, T.STUDY_TABLE_R);
  m.dec(11, 6, T.STUDY_TABLE_L);
  m.dec(12, 6, T.STUDY_TABLE_R);
  m.dec(6, 9, T.STUDY_TABLE_L);
  m.dec(7, 9, T.STUDY_TABLE_R);
  m.dec(11, 9, T.STUDY_TABLE_L);
  m.dec(12, 9, T.STUDY_TABLE_R);

  // Plants
  m.dec(17, 2, T.PLANT);
  m.dec(17, 11, T.PLANT);

  // Right door -> Hallway (x=19, y=6..7)
  m.wall(19, 6, T.DOOR_SLIDE_TOP);
  m.wall(19, 7, T.DOOR_SLIDE_BOT);
  m.rectGround(18, 6, 1, 2, T.DOOR_MAT);

  // Spawns
  m.addSpawn('default', 17, 7, 'left');
  m.addSpawn('from_hallway', 17, 7, 'left');

  // Doors
  m.addDoor('door_to_hallway', 18, 6, 2, 2, 'hallway', 'from_library', 'Exit to Hallway');

  // Interactables
  m.addInteractable('study_desk', 6, 6, 2, 2, {
    kind: 'activity',
    label: 'Library Study Desk',
    activityIds: ['study_library', 'do_assignment'],
  });
  m.addInteractable('library_shelves', 13, 2, 4, 2, {
    kind: 'activity',
    label: 'Browse Bookshelves',
    activityIds: ['read_books'],
  });

  // NPC spots
  m.addNpcSpot('librarian_spot', 6, 2, 'down');
  m.addNpcSpot('ren_study', 11, 8, 'up');
  m.addNpcSpot('aiko_study', 11, 5, 'down');
  m.addNpcSpot('door_exit', 17, 7, 'right');

  return m.toTiledJSON();
}

// ================================================================ 5. CAFETERIA
function buildCafeteria() {
  const m = new MapBuilder(20, 14);
  m.fillGround(T.CAFE_FLOOR);
  m.roomShell();

  // Back wall windows & food counter
  for (const x of [3, 4, 10, 11]) {
    m.wall(x, 0, T.WINDOW_BACK);
  }
  m.dec(2, 3, T.CAFE_COUNTER_L);
  m.dec(3, 3, T.CAFE_COUNTER_M);
  m.dec(4, 3, T.CAFE_COUNTER_M);
  m.dec(5, 3, T.CAFE_COUNTER_M);
  m.dec(6, 3, T.CAFE_COUNTER_R);

  // Vending machine
  m.dec(15, 1, T.VENDING_TOP);
  m.dec(15, 2, T.VENDING_BOT);
  m.dec(13, 2, T.TRASH_BIN);
  m.dec(1, 11, T.PLANT);

  // Dining tables & stools
  for (const ty of [6, 10]) {
    for (const tx of [3, 7, 11, 15]) {
      m.dec(tx, ty, T.CAFE_TABLE);
      m.dec(tx, ty - 1, T.CAFE_STOOL);
      m.dec(tx, ty + 1, T.CAFE_STOOL);
    }
  }

  // Right door -> Hallway (x=19, y=4..5)
  m.wall(19, 4, T.DOOR_SLIDE_TOP);
  m.wall(19, 5, T.DOOR_SLIDE_BOT);
  m.rectGround(18, 4, 1, 2, T.DOOR_MAT);

  // Spawns
  m.addSpawn('default', 17, 5, 'left');
  m.addSpawn('from_hallway', 17, 5, 'left');

  // Doors
  m.addDoor('door_to_hallway', 18, 4, 2, 2, 'hallway', 'from_cafeteria', 'Exit to Hallway');

  // Interactables
  m.addInteractable('food_counter', 2, 3, 5, 2, {
    kind: 'shop',
    label: 'Cafeteria Counter (Buy Food & Gifts)',
  });
  m.addInteractable('lunch_table', 7, 6, 2, 2, {
    kind: 'activity',
    label: 'Cafeteria Dining Table',
    activityIds: ['eat_lunch'],
  });
  m.addInteractable('cafe_vending', 15, 2, 1, 2, {
    kind: 'shop',
    label: 'Vending Machine',
  });

  // NPC spots
  m.addNpcSpot('cook_spot', 4, 2, 'down');
  m.addNpcSpot('yuki_lunch', 7, 8, 'up');
  m.addNpcSpot('aiko_lunch', 11, 8, 'up');
  m.addNpcSpot('kaito_lunch', 3, 8, 'up');
  m.addNpcSpot('door_exit', 17, 5, 'right');

  return m.toTiledJSON();
}

// ================================================================ 6. ROOFTOP
function buildRooftop() {
  const m = new MapBuilder(20, 13);
  m.fillGround(T.ROOF_FLOOR);

  // Sky border + chain-link fence around perimeter
  for (let x = 0; x < 20; x++) {
    m.wall(x, 0, T.SKY_ROOF);
    m.wall(x, 1, T.FENCE_H);
    m.wall(x, 12, T.FENCE_H);
  }
  for (let y = 1; y < 12; y++) {
    m.wall(0, y, T.FENCE_V);
    m.wall(19, y, T.FENCE_V);
  }
  m.wall(0, 1, T.FENCE_CORNER);
  m.wall(19, 1, T.FENCE_CORNER);

  // Rooftop stairhouse in top-right (x=13..18, y=1..3)
  for (let x = 13; x <= 18; x++) {
    m.wall(x, 1, T.WALL_TOP);
    m.wall(x, 2, T.WALL_LOWER);
  }
  m.wall(14, 2, T.DOOR_SLIDE_BOT);
  m.rectGround(14, 3, 1, 1, T.DOOR_MAT);

  // Vending machine next to stairhouse
  m.dec(16, 2, T.VENDING_TOP);
  m.dec(16, 3, T.VENDING_BOT);

  // Wooden benches
  m.dec(3, 3, T.BENCH_L);
  m.dec(4, 3, T.BENCH_R);
  m.dec(8, 3, T.BENCH_L);
  m.dec(9, 3, T.BENCH_R);
  m.dec(3, 9, T.BENCH_L);
  m.dec(4, 9, T.BENCH_R);

  // Potted plants & trash bin
  m.dec(2, 2, T.PLANT);
  m.dec(12, 3, T.TRASH_BIN);
  m.dec(17, 9, T.PLANT);

  // Spawns
  m.addSpawn('default', 14, 4, 'down');
  m.addSpawn('from_hallway', 14, 4, 'down');

  // Doors
  m.addDoor('door_to_hallway', 14, 2, 1, 2, 'hallway', 'from_rooftop', 'Go Downstairs to Hallway');

  // Interactables
  m.addInteractable('rooftop_bench', 3, 3, 2, 2, {
    kind: 'activity',
    label: 'Rooftop Bench (Rest & Relax)',
    activityIds: ['rest_rooftop'],
  });
  m.addInteractable('rooftop_vending', 16, 3, 1, 2, {
    kind: 'shop',
    label: 'Rooftop Vending Machine',
  });
  m.addInteractable('rooftop_fence', 6, 1, 5, 2, {
    kind: 'inspect',
    label: 'Look Over the Town',
    inspectText:
      'A gentle breeze carries cherry blossom petals across the peaceful town surrounding Sakura Academy.',
  });

  // NPC spots
  m.addNpcSpot('yuki_rooftop', 9, 5, 'up');
  m.addNpcSpot('ren_rooftop', 4, 8, 'right');
  m.addNpcSpot('aiko_rooftop', 8, 8, 'up');
  m.addNpcSpot('door_exit', 14, 4, 'up');

  return m.toTiledJSON();
}

export function generateAllMaps(mapsDir: string): void {
  fs.mkdirSync(mapsDir, { recursive: true });
  const maps: Record<string, ReturnType<MapBuilder['toTiledJSON']>> = {
    entrance: buildEntrance(),
    hallway: buildHallway(),
    classroom: buildClassroom(),
    library: buildLibrary(),
    cafeteria: buildCafeteria(),
    rooftop: buildRooftop(),
  };

  for (const [id, json] of Object.entries(maps)) {
    const outPath = path.join(mapsDir, `${id}.json`);
    fs.writeFileSync(outPath, JSON.stringify(json, null, 2), 'utf8');
    console.log(`Generated map: ${path.relative(process.cwd(), outPath)} (${json.width}x${json.height})`);
  }
}
