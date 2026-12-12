import path from 'node:path';
import { generateTileset } from './tiles/generateTileset';
import { generateAllSprites } from './characters/generateSprites';

const ASSETS_ROOT = path.resolve(process.cwd(), 'public', 'assets');

generateTileset(path.join(ASSETS_ROOT, 'tilesets', 'school.png'));
generateAllSprites(ASSETS_ROOT);
