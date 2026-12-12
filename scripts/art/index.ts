import path from 'node:path';
import { generateTileset } from './tiles/generateTileset';
import { generateAllSprites } from './characters/generateSprites';
import { generateItemIcons } from './items/generateItemIcons';

const ASSETS_ROOT = path.resolve(process.cwd(), 'public', 'assets');

generateTileset(path.join(ASSETS_ROOT, 'tilesets', 'school.png'));
generateAllSprites(ASSETS_ROOT);
generateItemIcons(ASSETS_ROOT);
