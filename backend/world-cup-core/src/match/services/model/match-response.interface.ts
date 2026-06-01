export interface MatchTeam {
    id: string;
    name: string;
    strategy: string;
    formation: string;
    coachName: string;
    coachProfile: string;
}

export interface MatchResponse {
  matchId: string;
  isActive: boolean;
  isFinished: boolean;
  minute: number;
  turn: number;
  score: string;
  team: MatchTeam;
  opponent: {
    id: string;
    name: string;
    strategy: string;
    formation: string;
    coachName: string;
    coachProfile: string;
  };
  summary: {
    teamGoals: number;
    opponentGoals: number;
    teamYellowCards: number;
    teamRedCards: number;
    opponentYellowCards: number;
    opponentRedCards: number;
  };
  events: Array<{
    minute: number;
    type: string;
    icon: string;
    text: string;
    teamId?: string;
    playerName?: string;
  }>;
}