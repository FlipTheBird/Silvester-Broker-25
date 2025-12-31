export enum GamePhase {
  SETUP = 'SETUP',
  WHEEL = 'WHEEL',
  GAME = 'GAME',
  DISTRIBUTION = 'DISTRIBUTION',
  GAMEOVER = 'GAMEOVER'
}

export enum PlayerColor {
  GREEN = 'green',
  BLUE = 'cyan',
  PINK = 'fuchsia',
  GOLD = 'yellow'
}

export interface Player {
  id: string;
  name: string;
  color: PlayerColor;
  status: 'waiting' | 'playing' | 'cashed_out' | 'crashed';
  payout: number; // Multiplier locked in this round (Units to distribute)
  bottleLevel: number; // 0.0 to 10.0 (Max capacity)
}

export interface GameState {
  multiplier: number;
  isCrashed: boolean;
  history: { time: number; value: number }[];
}

export type DrinkType = string;