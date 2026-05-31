export interface StartFinalResponse {
  matchId: string;
  teamId: string;
  opponentId: string;
  teamName: string;
  opponentName: string;
  messageItems: unknown[];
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
  options: { index: number; label: string; action: string }[];
  isFinished: boolean;
  result?: string;
  currentContext?: unknown;
}