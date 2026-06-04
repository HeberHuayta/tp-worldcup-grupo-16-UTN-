import { Controller, Get } from '@nestjs/common';
import { TeamStateService } from '../services/team-state.service'; 

@Controller('match/team-state')
export class TeamStateController {
  constructor(private readonly teamStateService: TeamStateService) {}

  @Get()
  async getTeamState() {
    return await this.teamStateService.getTeamState();
  }
}