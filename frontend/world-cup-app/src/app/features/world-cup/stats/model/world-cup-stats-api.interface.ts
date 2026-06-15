export interface StatsAwardItem {
  code: string;
  title: string;
  icon: string;
  winnerName: string;
  teamId: string;
  teamName: string;
  teamFlag: string;
  reason: string;
}

export interface StatsPodiumTeam {
  teamId: string;
  teamName: string;
}

export interface StatsPlayerStat {
  playerName: string;
  teamId: string;
  teamName: string;
  value: number;
}

export interface StatsCardStats {
  totalYellowCards: number;
  totalRedCards: number;
}

export interface WorldCupStatsApiResponse {
  totalMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  champion: StatsPodiumTeam | null;
  runnerUp: StatsPodiumTeam | null;
  thirdPlace: StatsPodiumTeam | null;
  fourthPlace: StatsPodiumTeam | null;
  topScorers: StatsPlayerStat[];
  topAssists: StatsPlayerStat[];
  bestGoalkeepers: StatsPlayerStat[];
  cleanSheetLeaders: StatsPlayerStat[];
  topPlayerOfMatch: StatsPlayerStat | null;
  cards: StatsCardStats;
}
