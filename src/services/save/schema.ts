import { z } from 'zod';

const LocationSchema = z.enum([
  'entrance',
  'hallway',
  'classroom',
  'library',
  'cafeteria',
  'rooftop',
]);

const PeriodSchema = z.enum([
  'arrival',
  'morning_class',
  'break',
  'late_morning_class',
  'lunch',
  'afternoon_class',
  'club_free',
  'after_school',
  'evening',
  'sleep',
]);

const NpcIdSchema = z.enum(['aiko', 'yuki', 'ren', 'kaito', 'sakura']);

const EndingIdSchema = z.enum([
  'best_friends',
  'academic_excellence',
  'popular_student',
  'balanced_school_life',
  'ordinary_week',
]);

const PositionSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
});

const AppearanceSchema = z.object({
  hairStyle: z.enum(['short', 'parted', 'wavy']),
  hairColor: z.enum(['dark', 'brown', 'auburn', 'navy']),
  uniform: z.enum(['blazer', 'vest']),
  portraitId: z.enum(['haruki_a', 'haruki_b', 'haruki_c']),
});

const PlayerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(32),
  age: z.number().int().min(10).max(99),
  energy: z.number().min(0).max(100),
  happiness: z.number().min(0).max(100),
  knowledge: z.number().min(0).max(100),
  reputation: z.number().min(0).max(100),
  money: z.number().min(0),
  currentLocation: LocationSchema,
  position: PositionSchema,
  appearance: AppearanceSchema,
});

const NpcSchema = z.object({
  id: NpcIdSchema,
  name: z.string().min(1),
  role: z.string(),
  personality: z.array(z.string()),
  personalityLine: z.string(),
  friendship: z.number().min(0).max(100),
  currentLocation: z.union([LocationSchema, z.literal('home')]),
  scheduleId: z.string(),
  position: PositionSchema,
  giftedToday: z.boolean(),
  talkedToday: z.boolean(),
});

const GameTimeSchema = z.object({
  day: z.number().int().min(1).max(30),
  hour: z.number().int().min(0).max(23),
  minute: z.number().int().min(0).max(59),
  period: PeriodSchema,
});

const InventoryItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  type: z.enum(['food', 'study', 'quest', 'gift']),
  quantity: z.number().int().min(1),
});

const CountersSchema = z.object({
  classesAttended: z.number().int().min(0),
  assignmentsCompleted: z.number().int().min(0),
  festivalPrepCount: z.number().int().min(0),
  activitiesByType: z.record(z.string(), z.number().int().min(0)),
  quizScore: z.number().int().min(0),
});

export const GameSaveSchema = z.object({
  version: z.number().int().min(1),
  savedAt: z.string(),
  player: PlayerSchema,
  gameTime: GameTimeSchema,
  npcs: z.array(NpcSchema).length(5),
  inventory: z.array(InventoryItemSchema),
  completedEvents: z.array(z.string()),
  storyFlags: z.record(z.string(), z.boolean()),
  unlockedEndings: z.array(EndingIdSchema),
  currentLocation: LocationSchema,
  counters: CountersSchema,
  metNpcs: z.array(NpcIdSchema),
  attendedBlocksToday: z.array(z.string()),
});
