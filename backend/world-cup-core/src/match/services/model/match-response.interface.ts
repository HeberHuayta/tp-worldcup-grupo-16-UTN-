export interface MatchTeam {
    id: string;
    name: string;
    strategy: string;
    formation: string;
    coachName: string;
    coachProfile: string;
}

export interface MatchSummary {
    teamGoals: number;
    opponentGoals: number;
    teamYellowCards: number;
    teamRedCards: number;
    opponentYellowCards: number;
    opponentRedCards: number;
}

export interface MatchEvent {
    minute: number;
    type: string;
    icon: string;
    text: string;
    teamId?: string;
    playerName?: string;
}
export interface MatchResponse {
  matchId: string;
  isActive: boolean;
  isFinished: boolean;
  minute: number;
  turn: number;
  score: string;
  team: MatchTeam;
  opponent: MatchTeam;
  summary: MatchSummary;
  events: MatchEvent[];
}