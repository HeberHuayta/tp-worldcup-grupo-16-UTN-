import {
  StatsAwardItem,
  StatsPlayerStat,
  StatsPodiumTeam,
} from './world-cup-stats-api.interface';

export interface WorldCupStatsViewModel {
  lang: 'es' | 'en';
  loading: boolean;
  errorMessage: string;
  showNoDataState: boolean;
  totalMatches: number;
  totalGoals: number;
  avgGoalsPerMatch: number;
  totalYellowCards: number;
  totalRedCards: number;
  podium: StatsPodiumTeam[];
  topScorers: StatsPlayerStat[];
topAssists: StatsPlayerStat[];
  bestGoalkeepers: StatsPlayerStat[];
  awards: StatsAwardItem[];
}
