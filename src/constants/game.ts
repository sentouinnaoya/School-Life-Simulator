import type {
  GameCounters,
  GameSave,
  GameSettings,
  GameTime,
  LocationId,
  NPC,
  PeriodId,
  Player,
  PlayerAppearance,
} from '@/types/game';

export const SAVE_VERSION = 1;
export const MAX_DAYS = 7;
export const DAILY_ALLOWANCE = 500;
export const WALK_MS_PER_GAME_MINUTE = 1500;

export const PALETTE = {
  blush: '#FDF1EE',
  sakura: '#EE8FA3',
  navy: '#2B3652',
  cream: '#FFF6EC',
  honey: '#C89B62',
  slate: '#2F5D4A',
  leaf: '#6FCF6A',
  campus: '#4F8F4A',
  stone: '#E8DCC4',
  gold: '#E2B85C',
} as const;

export const LOCATION_LABELS: Record<LocationId, string> = {
  entrance: 'School Entrance',
  hallway: 'Main Hallway',
  classroom: 'Classroom 2-A',
  library: 'Library',
  cafeteria: 'Cafeteria',
  rooftop: 'School Rooftop',
};

export interface PeriodWindow {
  id: PeriodId;
  label: string;
  startMinute: number;
  endMinute: number;
}

export const TIMETABLE: PeriodWindow[] = [
  { id: 'arrival', label: 'Arrival', startMinute: 7 * 60, endMinute: 8 * 60 },
  { id: 'morning_class', label: 'Morning Class', startMinute: 8 * 60, endMinute: 10 * 60 },
  { id: 'break', label: 'Break Time', startMinute: 10 * 60, endMinute: 10 * 60 + 30 },
  { id: 'late_morning_class', label: 'Midday Class', startMinute: 10 * 60 + 30, endMinute: 12 * 60 },
  { id: 'lunch', label: 'Lunch Break', startMinute: 12 * 60, endMinute: 13 * 60 },
  { id: 'afternoon_class', label: 'Afternoon Class', startMinute: 13 * 60, endMinute: 15 * 60 },
  { id: 'club_free', label: 'Clubs & Free Time', startMinute: 15 * 60, endMinute: 16 * 60 },
  { id: 'after_school', label: 'After School', startMinute: 16 * 60, endMinute: 18 * 60 },
  { id: 'evening', label: 'Evening', startMinute: 18 * 60, endMinute: 22 * 60 },
  { id: 'sleep', label: 'Late Night', startMinute: 22 * 60, endMinute: 24 * 60 },
];

export interface FriendshipTier {
  label: string;
  min: number;
  max: number;
  description: string;
}

export const FRIENDSHIP_TIERS: FriendshipTier[] = [
  { label: 'Stranger', min: 0, max: 19, description: 'You have just met and barely know each other.' },
  { label: 'Acquaintance', min: 20, max: 39, description: 'You greet each other warmly around school.' },
  { label: 'Friend', min: 40, max: 59, description: 'You enjoy spending breaks and activities together.' },
  { label: 'Close Friend', min: 60, max: 79, description: 'You trust each other with personal stories and plans.' },
  { label: 'Best Friend', min: 80, max: 100, description: 'An unbreakable bond formed at Sakura Academy.' },
];

export interface AcademicTier {
  label: 'Beginner' | 'Average' | 'Good' | 'Excellent';
  min: number;
  max: number;
}

export const ACADEMIC_TIERS: AcademicTier[] = [
  { label: 'Beginner', min: 0, max: 24 },
  { label: 'Average', min: 25, max: 49 },
  { label: 'Good', min: 50, max: 74 },
  { label: 'Excellent', min: 75, max: 100 },
];

export const DEFAULT_APPEARANCE: PlayerAppearance = {
  hairStyle: 'short',
  hairColor: 'dark',
  uniform: 'blazer',
  portraitId: 'haruki_a',
};

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.7,
  musicVolume: 0.55,
  sfxVolume: 0.8,
  muted: false,
  textSpeed: 'normal',
};

export const INITIAL_NPCS: NPC[] = [
  {
    id: 'aiko',
    name: 'Aiko Tanaka',
    role: 'Class Representative',
    personality: ['Kind', 'Diligent', 'Helpful'],
    personalityLine: 'Kind, diligent, helpful.',
    friendship: 10,
    currentLocation: 'entrance',
    scheduleId: 'aiko',
    position: { x: 0, y: 0 },
    giftedToday: false,
    talkedToday: false,
  },
  {
    id: 'yuki',
    name: 'Yuki Nakamura',
    role: 'Childhood Friend',
    personality: ['Bright', 'Cheerful', 'Friendly'],
    personalityLine: 'Bright, cheerful, friendly.',
    friendship: 20,
    currentLocation: 'entrance',
    scheduleId: 'yuki',
    position: { x: 0, y: 0 },
    giftedToday: false,
    talkedToday: false,
  },
  {
    id: 'ren',
    name: 'Ren Sato',
    role: 'Quiet Student',
    personality: ['Thoughtful', 'Observant'],
    personalityLine: 'Thoughtful, observant.',
    friendship: 5,
    currentLocation: 'entrance',
    scheduleId: 'ren',
    position: { x: 0, y: 0 },
    giftedToday: false,
    talkedToday: false,
  },
  {
    id: 'kaito',
    name: 'Kaito Suzuki',
    role: 'Athletic Student',
    personality: ['Active', 'Confident', 'Encouraging'],
    personalityLine: 'Active, confident, encouraging.',
    friendship: 10,
    currentLocation: 'entrance',
    scheduleId: 'kaito',
    position: { x: 0, y: 0 },
    giftedToday: false,
    talkedToday: false,
  },
  {
    id: 'sakura',
    name: 'Ms. Sakura',
    role: 'Supportive Teacher',
    personality: ['Patient', 'Kind', 'Wise'],
    personalityLine: 'Patient, kind, wise.',
    friendship: 15,
    currentLocation: 'classroom',
    scheduleId: 'sakura',
    position: { x: 0, y: 0 },
    giftedToday: false,
    talkedToday: false,
  },
];

export function createInitialCounters(): GameCounters {
  return {
    classesAttended: 0,
    assignmentsCompleted: 0,
    festivalPrepCount: 0,
    activitiesByType: {},
    quizScore: 0,
  };
}

export function createNewGameState(
  name = 'Haruki',
  appearance: PlayerAppearance = DEFAULT_APPEARANCE,
): GameSave {
  const cleanName = name.trim() || 'Haruki';
  const player: Player = {
    id: 'player',
    name: cleanName,
    age: 16,
    energy: 100,
    happiness: 75,
    knowledge: 20,
    reputation: 20,
    money: DAILY_ALLOWANCE,
    currentLocation: 'entrance',
    position: { x: 160, y: 180 },
    appearance: { ...appearance },
  };
  const gameTime: GameTime = {
    day: 1,
    hour: 7,
    minute: 0,
    period: 'arrival',
  };
  return {
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    player,
    gameTime,
    npcs: INITIAL_NPCS.map((n) => ({ ...n, personality: [...n.personality], position: { ...n.position } })),
    inventory: [
      {
        id: 'notebook',
        name: 'Class Notebook',
        description: 'A crisp lined notebook for class notes and assignments.',
        type: 'quest',
        quantity: 1,
      },
      {
        id: 'milk',
        name: 'Strawberry Milk',
        description: 'Sweet carton of school-store milk. Restores 10 energy.',
        type: 'food',
        quantity: 1,
      },
    ],
    completedEvents: [],
    storyFlags: {},
    unlockedEndings: [],
    currentLocation: 'entrance',
    counters: createInitialCounters(),
    metNpcs: [],
    attendedBlocksToday: [],
  };
}
