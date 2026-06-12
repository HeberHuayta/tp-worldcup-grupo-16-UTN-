import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { StatsAwardsService } from '../services/stats-awards.service';

@ApiTags('world-cup')
@Controller('world-cup')
export class StatsAwardsController {
  constructor(
    private readonly statsAwardsService: StatsAwardsService,
  ) {}

  @Get('stats')
  async getStats() {
    return this.statsAwardsService.getStats();
  }

  @Get('awards')
  async getAwards() {
    return this.statsAwardsService.getAwards();
  }
}