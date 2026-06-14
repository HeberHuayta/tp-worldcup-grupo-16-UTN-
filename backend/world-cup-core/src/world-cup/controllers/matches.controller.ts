import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { MatchesService } from '../services/matches.service';
import { MatchesQueryRequest } from './request/matches-query.request';

@ApiTags('world-cup')
@Controller('world-cup')
export class MatchesController extends AbstractController {
  constructor(private readonly matchesService: MatchesService) {
    super();
  }

  @Get('matches')
  @ApiOperation({ summary: 'Get world cup matches' })
  public async getMatches(@Query() query: MatchesQueryRequest) {
    return this.createOkResponse(
      await this.matchesService.getMatches(query.stage, query.lang),
    );
  }
}
