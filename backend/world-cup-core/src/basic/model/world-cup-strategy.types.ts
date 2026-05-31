export interface Strategy {
  code: string;        // Opciones posibles: "ATTACK", "DEFENSE", "COUNTER_ATTACK"
  label: string;       // Opciones posibles: "Ataque", "Defensa", "Contraataque"
  description?: string;
  compatibleFormations?: string[];
}