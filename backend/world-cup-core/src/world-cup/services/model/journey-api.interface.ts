export interface JourneyMatchApi {
  stage: string;
  rival: {
    name: string;
    flag: string;
  };
  goalsFor: number;
  goalsAgainst: number;
  played: boolean;
  resolution: string;
  result: string;
}

export interface JourneyApiResponse {
  stage: string;
  summary: string;
  matches: JourneyMatchApi[];
}
