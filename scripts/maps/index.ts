import path from 'node:path';
import { generateAllMaps } from './buildMaps';

const MAPS_DIR = path.resolve(process.cwd(), 'public', 'assets', 'maps');
generateAllMaps(MAPS_DIR);
