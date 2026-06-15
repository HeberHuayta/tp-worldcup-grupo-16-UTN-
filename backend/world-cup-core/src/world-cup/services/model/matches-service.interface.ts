export interface MatchPlayerMinuteDetail {
  playerName: string;
  minute: number;
}

export interface MatchCardDetail {
  playerName: string;
  minute: number;
  cardType: 'YELLOW' | 'RED';
}

export interface MatchSubstitutionDetail {
  playerInName: string;
  playerOutName: string;
  minute: number;
}

export interface WorldCupMatch {
  stage: string;
  groupName: string | null;
  matchCode: string;
  homeTeamId: string;
  homeTeamName: string;
  awayTeamId: string;
  awayTeamName: string;
  homeGoals: number | null;
  awayGoals: number | null;
  homePenaltyGoals: number | null;
  awayPenaltyGoals: number | null;
  winnerTeamId: string | null;
  winnerTeamName: string | null;
  resolution: string;
  isPending: boolean;
  playerOfMatch: {
    name: string;
    teamId: string;
  } | null;
  homeTeamGoalsDetails?: MatchPlayerMinuteDetail[];
  awayTeamGoalsDetails?: MatchPlayerMinuteDetail[];
  homeGoalsDetails?: MatchPlayerMinuteDetail[];
  awayGoalsDetails?: MatchPlayerMinuteDetail[];
  homeTeamCardsDetails?: MatchCardDetail[];
  awayTeamCardsDetails?: MatchCardDetail[];
  homeCardsDetails?: MatchCardDetail[];
  awayCardsDetails?: MatchCardDetail[];
  homeTeamSubstitutionsDetails?: MatchSubstitutionDetail[];
  awayTeamSubstitutionsDetails?: MatchSubstitutionDetail[];
  homeSubstitutionsDetails?: MatchSubstitutionDetail[];
  awaySubstitutionsDetails?: MatchSubstitutionDetail[];
  homeTeamInjuriesDetails?: MatchPlayerMinuteDetail[];
  awayTeamInjuriesDetails?: MatchPlayerMinuteDetail[];
  homeInjuriesDetails?: MatchPlayerMinuteDetail[];
  awayInjuriesDetails?: MatchPlayerMinuteDetail[];
}

export interface AvailableStage {
  stage: string;
  label: string;
  count: number;
}

export interface MappedMatchItem {
  stage: string;
  stageLabel: string;
  groupName: string | null;
  matchCode: string;
  homeTeamId: string;
  homeTeamName: string;
  homeFlag: string;
  awayTeamId: string;
  awayTeamName: string;
  awayFlag: string;
  scoreLabel: string;
  penaltyLabel: string | null;
  resolution: string;
  resolutionLabel: string;
  isPending: boolean;
  winnerTeamId: string | null;
  winnerTeamName: string | null;
  winnerFlag: string | null;
  playerOfMatchName: string | null;
  playerOfMatchTeamId: string | null;
  playerOfMatchFlag: string | null;
  goalsSummary: string | null;
  cardsSummary: string | null;
  substitutionsSummary: string | null;
  injuriesSummary: string | null;
}

export interface MatchesMappedResponse {
  teamId: string;
  lang: string;
  worldCupId: string;
  selectedStage: string;
  availableStages: AvailableStage[];
  totalMatches: number;
  playedMatches: number;
  pendingMatches: number;
  matches: MappedMatchItem[];
}
