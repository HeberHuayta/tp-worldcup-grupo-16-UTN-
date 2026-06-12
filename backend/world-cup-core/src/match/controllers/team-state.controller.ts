import { Controller, Get } from '@nestjs/common';
import { TeamStateService } from '../services/team-state.service'; 

@Controller('match/team-state')
export class TeamStateController {
  constructor(private readonly teamStateService: TeamStateService) {}

@Get()
async getTeamState() {
  console.log('Petición recibida para getTeamState');
    try {
      return await this.teamStateService.getTeamState();
    } catch (error) {
      console.error('Error en controller:', error);
      throw error;
    }
  }
}