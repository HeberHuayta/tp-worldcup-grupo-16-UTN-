import { WorldCupMessageItem } from "./world-cup-message-item.interface";
import { WorldCupOptionItem } from "./world-cup-option-item.interface";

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
}

export interface StartFinalResponse {
  matchId: string;
  teamId: string;
  opponentId: string;
  teamName: string;
  opponentName: string;
  messageItems: WorldCupMessageItem[];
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
  options: WorldCupOptionItem[];
  isFinished: boolean;
  result?: string;
  currentContext?: MatchCurrentContext;
}