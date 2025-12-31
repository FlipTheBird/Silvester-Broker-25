import { PlayerColor } from './types';

export const COLORS = {
  [PlayerColor.GREEN]: {
    bg: 'bg-green-500',
    text: 'text-green-400',
    border: 'border-green-500',
    glow: 'shadow-green-500/50',
    hex: '#4ade80'
  },
  [PlayerColor.BLUE]: {
    bg: 'bg-cyan-500',
    text: 'text-cyan-400',
    border: 'border-cyan-500',
    glow: 'shadow-cyan-500/50',
    hex: '#22d3ee'
  },
  [PlayerColor.PINK]: {
    bg: 'bg-fuchsia-500',
    text: 'text-fuchsia-400',
    border: 'border-fuchsia-500',
    glow: 'shadow-fuchsia-500/50',
    hex: '#d946ef'
  },
  [PlayerColor.GOLD]: {
    bg: 'bg-yellow-500',
    text: 'text-yellow-400',
    border: 'border-yellow-500',
    glow: 'shadow-yellow-500/50',
    hex: '#facc15'
  }
};

export const NEWS_TICKER = [
  "Börse spielt verrückt: Sektsteuer um 200% erhöht!",
  "Elon Musk kauft lokale Eckkneipe für 44 Mrd.",
  "Eiswürfel-Knappheit in der Antarktis gemeldet.",
  "Experten warnen: Nüchternheit gefährdet die Stimmung.",
  "Dönerpreisbremse gescheitert - Investoren panisch.",
  "Breaking: Katerfrühstück als UNESCO Weltkulturerbe nominiert.",
  "Insider: Der nächste Crash kommt bestimmt...",
  "Alkohol-Aktien im Höhenflug!",
  "Investiere jetzt in Kopfschmerztabletten!",
  "Die Blase platzt gleich... oder doch nicht?",
  "Bier-Pipeline nach Mallorca fertiggestellt."
];

export const DEFAULT_DRINKS = [
  "Bier",
  "Shot (Wodka)",
  "Wein",
  "Wasser (Niete)",
  "Sekt",
  "Shot (Tequila)"
];