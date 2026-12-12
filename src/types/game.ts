export type LocationId =
  | 'entrance'
  | 'hallway'
  | 'classroom'
  | 'library'
  | 'cafeteria'
  | 'rooftop';

export type PeriodId =
  | 'arrival'
  | 'morning_class'
  | 'break'
  | 'late_morning_class'
  | 'lunch'
  | 'afternoon_class'
  | 'club_free'
  | 'after_school'
  | 'evening'
  | 'sleep';

export type NpcId = 'aiko' | 'yuki' | 'ren' | 'kaito' | 'sakura';

export type BackgroundNpcId = 'librarian' | 'cook' | 'classmate_a' | 'classmate_b';

export type AnyNpcId = NpcId | BackgroundNpcId;

export type ExpressionId = 'neutral' | 'happy' | 'surprised' | 'embarrassed';

export type Direction = 'down' | 'left' | 'right' | 'up';

export type StatId = 'energy' | 'happiness' | 'knowledge' | 'reputation';

export type HairStyleId = 'short' | 'parted' | 'wavy';
export type HairColorId = 'dark' | 'brown' | 'auburn' | 'navy';
export type UniformId = 'blazer' | 'vest';
export type PlayerPortraitId = 'haruki_a' | 'haruki_b' | 'haruki_c';

export interface PlayerAppearance {
  hairStyle: HairStyleId;
  hairColor: HairColorId;
  uniform: UniformId;
  portraitId: PlayerPortraitId;
}

export interface Position {
  x: number;
  y: number;
}

export interface Player {
  id: string;
  name: string;
  age: number;
  energy: number;
  happiness: number;
  knowledge: number;
  reputation: number;
  money: number;
  currentLocation: LocationId;
  position: Position;
  appearance: PlayerAppearance;
}

export interface NPC {
  id: NpcId;
  name: string;
  role: string;
  personality: string[];
  personalityLine: string;
  friendship: number;
  currentLocation: LocationId | 'home';
  scheduleId: string;
  position: Position;
  giftedToday: boolean;
  talkedToday: boolean;
}

export interface GameTime {
  day: number;
  hour: number;
  minute: number;
  period: PeriodId;
}

export type ItemType = 'food' | 'study' | 'quest' | 'gift';

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  type: ItemType;
  quantity: number;
}

export interface GameCounters {
  classesAttended: number;
  assignmentsCompleted: number;
  festivalPrepCount: number;
  activitiesByType: Record<string, number>;
  quizScore: number;
}

export type EndingId =
  | 'best_friends'
  | 'academic_excellence'
  | 'popular_student'
  | 'balanced_school_life'
  | 'ordinary_week';

export interface GameSave {
  version: number;
  savedAt: string;
  player: Player;
  gameTime: GameTime;
  npcs: NPC[];
  inventory: InventoryItem[];
  completedEvents: string[];
  storyFlags: Record<string, boolean>;
  unlockedEndings: EndingId[];
  currentLocation: LocationId;
  counters: GameCounters;
  metNpcs: NpcId[];
  attendedBlocksToday: string[];
}

export type TextSpeed = 'slow' | 'normal' | 'fast';

export interface GameSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  textSpeed: TextSpeed;
}

export type CmpOp = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte';

export type Condition =
  | { type: 'day'; op: CmpOp; value: number }
  | { type: 'time'; from: string; to: string }
  | { type: 'period'; is: PeriodId[] }
  | { type: 'stat'; stat: StatId; op: CmpOp; value: number }
  | { type: 'friendship'; npc: NpcId; op: CmpOp; value: number }
  | { type: 'flag'; flag: string; is: boolean }
  | { type: 'eventCompleted'; event: string; is: boolean }
  | { type: 'location'; is: LocationId }
  | { type: 'hasItem'; item: string; qty?: number }
  | { type: 'counter'; counter: string; op: CmpOp; value: number }
  | { type: 'metNpc'; npc: NpcId; is: boolean }
  | { type: 'notAttendedCurrentBlock' }
  | { type: 'any'; of: Condition[] };

export type Effect =
  | { type: 'stat'; stat: StatId; delta: number }
  | { type: 'friendship'; npc: NpcId; delta: number }
  | { type: 'setFlag'; flag: string; value?: boolean }
  | { type: 'giveItem'; item: string; qty?: number }
  | { type: 'takeItem'; item: string; qty?: number }
  | { type: 'money'; delta: number }
  | { type: 'advanceTime'; minutes: number }
  | { type: 'counter'; counter: string; delta: number }
  | { type: 'completeEvent'; event: string }
  | { type: 'toast'; message: string }
  | { type: 'startEnding' };

export interface DialogueChoice {
  text: string;
  conditions?: Condition[];
  effects?: Effect[];
  next: string | null;
}

export interface DialogueNode {
  speaker: NpcId | BackgroundNpcId | 'player' | 'narrator';
  speakerName?: string;
  expression?: ExpressionId;
  text: string;
  choices?: DialogueChoice[];
  effects?: Effect[];
  next?: string | null;
  end?: boolean;
}

export interface DialogueScript {
  id: string;
  npc: AnyNpcId | 'event';
  priority: number;
  once?: boolean;
  conditions?: Condition[];
  start: string;
  nodes: Record<string, DialogueNode>;
}

export interface ActiveDialogue {
  dialogueId: string;
  nodeId: string;
  npcId?: AnyNpcId;
  onCompleteEventId?: string;
}

export interface ActivityDefinition {
  id: string;
  name: string;
  description: string;
  category: string;
  location: LocationId | 'home';
  durationMinutes: number;
  energyCost: number;
  moneyCost?: number;
  conditions?: Condition[];
  effects: Effect[];
  resultText: string;
  isClass?: boolean;
}

export interface GameEventDefinition {
  id: string;
  title: string;
  trigger:
    | 'dayStart'
    | 'enterLocation'
    | 'timeReached'
    | 'activityComplete'
    | 'dialogueEnd'
    | 'interact';
  location?: LocationId;
  at?: string;
  activityId?: string;
  npc?: NpcId;
  conditions: Condition[];
  once: boolean;
  priority: number;
  dialogueId?: string;
  effects?: Effect[];
}

export interface NpcPlacement {
  npcId: NpcId;
  location: LocationId | 'home';
  spotId: string;
  facing: Direction;
}

export interface InteractionPrompt {
  id: string;
  kind: 'npc' | 'door' | 'activity' | 'inspect' | 'shop' | 'gate';
  label: string;
  targetId?: string;
  activityIds?: string[];
  inspectText?: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'info' | 'positive' | 'warning';
}

export type SfxId =
  | 'footstep'
  | 'door'
  | 'interact'
  | 'menu_move'
  | 'menu_confirm'
  | 'menu_back'
  | 'notify'
  | 'bell';
