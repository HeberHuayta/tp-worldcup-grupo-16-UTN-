import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class TeamStateService {
  async getTeamState() {
    try {
      // traemos la formación
      const squadResponse = await fetch('http://localhost:5101/worldCup/match/current/squad');
      const squadData = await squadResponse.json();

      // traemos la lista completa de jugadores (como el filtro teamid falla en /current/)
      const statsResponse = await fetch('http://localhost:5101/worldCup/world-cup/current/player-stats');
      const statsData = await statsResponse.json();

      // FILTRADO MANUAL: 
      // Si statsData tiene una propiedad data (que es un array) filtramos por 'ecu' 
      // y por jugadores que tengan tarjetas, goles o asistencias.
      let filteredPlayers = statsData;
      if (statsData.data && Array.isArray(statsData.data)) {
        filteredPlayers = {
          ...statsData,
          data: statsData.data.filter((p: any) => 
            p.teamId === 'ecu' && 
            (p.yellowCards > 0 || p.redCards > 0 || p.goals > 0 || p.assists > 0)
          )
        };
      }

      // retornamos el objeto con la lista ya filtrada
      return {
        matchDetails: squadData.data,
        playerStats: filteredPlayers
      };

    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido';
      throw new HttpException(
        'Error al conectar con el simulador: ' + message,
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}