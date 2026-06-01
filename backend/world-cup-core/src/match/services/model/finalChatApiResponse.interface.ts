// Opciones disponibles para el usuario en cada turno
export interface FinalChatOptionApiItem {
  index: number;
  action: string;
  label: string;
}

// Mensaje individual del chat
export interface FinalChatMessageApiItem {
  type: string;
  text: string;
  minute: number;
  turn: number;
  teamId: string | null;
  teamName: string | null;
  playerName: string | null;
  bubbleRole: 'system' | 'bot' | 'user';
  icon: string;
}

// Estrategia en el catálogo
export interface FinalChatStrategyCatalogApiItem {
  strategy: string;
  strategyLabel: string;
  description: string;
}

// Formación del catálogo
export interface FinalChatFormationCatalogApiItem {
  formation: string;
  description: string;
}

export interface FinalChatApiResponse {
  // Identificadores
  teamId: string;
  opponentId?: string;
  lang: 'es' | 'en';
  matchId: string;
  
  // Estado del partido
  isFinished: boolean;
  result: string | null;
  minute: number;
  turn: number;
  score: string;
  
  // Situación actual en cancha
  zone: string | null;
  zoneLabel: string;
  possession: string;     
  ballCarrier: string;
  eventType: string;
  eventTypeLabel?: string;
  
  // Datos del equipo del usuario
  teamName: string;
  teamFlag: string;
  teamCoachName: string;
  teamCoachProfile: string;
  teamStrategy: string;
  teamStrategyLabel: string;
  teamFormation: string;
  
  // Datos del equipo rival
  opponentName: string;
  opponentFlag: string;
  opponentCoachName: string;
  opponentCoachProfile: string;
  opponentStrategy: string;
  opponentStrategyLabel: string;
  opponentFormation: string;
  
  // Opciones y mensajes
  options: FinalChatOptionApiItem[];
  canPlay: boolean;
  messageItems: FinalChatMessageApiItem[];
  
  // Catálogos para selectores
  strategyCatalog: FinalChatStrategyCatalogApiItem[];
  formationCatalog: FinalChatFormationCatalogApiItem[];
  
  // Resumen de campo (opcional)
  onFieldSummary: string[];
}