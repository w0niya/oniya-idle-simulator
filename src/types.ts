export type Status = {
  tension: number;
  calmness: number;
  stress: number;
  streamingUrge: number;
};

export type Choice = {
  text: string;
  nextPrompt: string;
};

export type AudioCategory = 'NORMAL' | 'CHAOS' | 'STREAM' | 'SERIOUS' | 'EMOTION' | 'BAD_END';

export type AudioState = {
  bgmCategory: AudioCategory;
  bgmDescription: string;
  sfxList: string[];
  bgmVolume: number;
  sfxVolume: number;
  isMuted: boolean;
};

export type Scene = {
  description: string;
  oniyaDialogue: string;
  choices: Choice[];
  statusDelta: Partial<Status>;
  visualHint?: string;
  audio?: Partial<AudioState>;
  isEnding?: boolean;
  endingTitle?: string;
};

export type GameState = {
  status: Status;
  audio: AudioState;
  history: { scene: Scene; selectedChoice?: string }[];
  currentScene: Scene | null;
  isGameOver: boolean;
  endingTitle?: string;
};
