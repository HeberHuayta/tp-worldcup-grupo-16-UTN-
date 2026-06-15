export interface TeamRivalApiItem {
    id: string,
    name: string
}

export interface RivalTeamApiItem {
  id: string;
  name: string;
  group: string;
  footballAssociation: string;
  rating: number;
  coach: string;
  captain: string;
  strategy: string;
  formation: string;
}

export interface RivalCoachApiItem {
  name?: string;
}

export interface RivalItem {
  id: string;
  name: string;
  shortCode: string;
  flag: string;
  confederation: string;
  overallRating: number;
  coachName: string;
  captainName: string;
  strategy: string;
  strategyLabel: string;
  formation: string;
}

export interface RivalsApiResponse {
  teamId: string;
  totalRivals: number;
  rivals: RivalItem[];
}