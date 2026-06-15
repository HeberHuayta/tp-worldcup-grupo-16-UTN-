export interface MatchPlayer {
  playerId: string;
  name: string;
  position: string;
  shirtNumber: number;
  age: number;
  skill: number;
  attack: number;
  defense: number;
  energy: number;
  isCaptain: boolean;
}

export interface TacticalLine {
  attack: number;
  defense: number;
  midfield: number;
}

export interface TacticalSnapshot {
  teamStrategy: string;
  teamFormation: string;
  opponentStrategy: string;
  opponentFormation: string;
  teamPenaltyPoints: number;
  opponentPenaltyPoints: number;
  teamLine: TacticalLine;
  opponentLine: TacticalLine;
}

export interface MatchCurrentContext {
  matchId: string;
  turn: number;
  minute: number;
  eventType: string;
  zone: string;
  possession: string;
  userTeamId: string;
  userTeamName: string;
  opponentTeamId: string;
  opponentTeamName: string;
  actingTeamId: string;
  actingTeamName: string;
  defendingTeamId: string;
  defendingTeamName: string;
  actingPlayer: MatchPlayer;
  teammatesInZone: MatchPlayer[];
  opponentsInZone: MatchPlayer[];
  actingOnFieldCount: number;
  defendingOnFieldCount: number;
  tacticalSnapshot: TacticalSnapshot;
  availableActions: string[];
  isPendingSetPiece: boolean;
  isRivalryMatch: boolean;
  lastAction: string;
  lastOutcome: string;
}

export interface MessageItem {
  type: string;
  text: string;
  minute: number;
  turn: number;
  teamId: string | null;
  teamName: string | null;
  playerName: string | null;
}

export interface OptionItem {
  index: number;
  action: string;
  label: string;
}

export interface MatchResponse {
  matchId: string;
  teamId: string;
  teamName: string;
  opponentId: string;
  opponentName: string;
  messageItems: MessageItem[];
  score: string;
  minute: number;
  turn: number;
  zone: string;
  possession: string;
  ballCarrier?: string;
  teamStrategy: string;
  teamFormation: string;
  teamCoachName: string;
  teamCoachProfile: string;
  opponentStrategy: string;
  opponentFormation: string;
  opponentCoachName: string;
  opponentCoachProfile: string;
  eventType: string;
  options: OptionItem[];
  isFinished: boolean;
  result?: string | null;
  currentContext: MatchCurrentContext;
}

export interface FinalStatusResponse {
  canStartFinal: boolean;
  hasActiveFinal: boolean;
  matchId: string | null;
}

export interface StrategyCatalogItem {
  strategy: string;
  strategyLabel: string;
  description: string;
  compatibleFormations: string[];
}

export interface FormationCatalogItem {
  formation: string;
  description: string;
  compatibleStrategies: string[];
}