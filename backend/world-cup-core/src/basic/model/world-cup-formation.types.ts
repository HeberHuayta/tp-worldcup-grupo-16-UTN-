export interface Formation {
  code: string;        // Ejemplos: "4-3-3", "4-4-2", "5-4-1"
  label: string;       // Ejemplos: "4-3-3"
  description?: string;
  compatibleStrategies?: string[];
}