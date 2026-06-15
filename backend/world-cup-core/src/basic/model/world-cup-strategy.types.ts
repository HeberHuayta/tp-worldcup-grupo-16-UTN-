export interface Strategy {
  code: string;           // Available options: "ATTACK", "DEFENSE", "COUNTER_ATTACK"
  label: string;          // Available options: "Ataque", "Defensa", "Contraataque"
  strategy?: string;      
  description: string;
  compatibleFormations?: string[];
  strategyLineImpact?: {
    attack: number;
    defense: number;
    midfield: number;
  };
}