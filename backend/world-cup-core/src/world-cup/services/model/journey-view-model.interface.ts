export interface JourneyViewModel {
  stage: string;
  summary: string;
  totalMatches: number;
  champion: boolean;
  matches: {
    stage: string;
    rival: string;
    flag: string;
    score: string;
    resolution: string;
    result: string;
  }[];
}
