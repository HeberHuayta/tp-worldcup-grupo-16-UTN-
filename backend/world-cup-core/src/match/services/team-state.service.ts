import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class TeamStateService {
  
  async getTeamState() {
    try {
      const response = await fetch('http://localhost:5101/worldCup/match/current/squad');
      
      if (!response.ok) {
         throw new HttpException('No hay un partido activo', HttpStatus.NOT_FOUND);
      }

      const jsonResponse = await response.json();
      return jsonResponse.data;

    } catch (error) {
      throw new HttpException(
        'Error al conectar con el simulador', 
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}