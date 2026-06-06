import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { WorldCupHistoryService } from '../services/world-cup-history.service';

@ApiTags('world-cup')
@Controller('world-cup')
export class WorldCupHistoryController {
  constructor(private readonly historyService: WorldCupHistoryService) {}

  @Get('history')
  async getHistory() {
    const data = await this.historyService.getHistory();
    return { success: true, data };
  }
}