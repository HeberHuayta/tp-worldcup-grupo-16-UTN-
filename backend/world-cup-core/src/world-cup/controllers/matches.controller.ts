import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { MatchesService } from '../services/matches.service';

@ApiTags('world-cup')
@Controller('world-cup')
export class MatchesController extends AbstractController {
  constructor(private readonly matchesService: MatchesService) {
    super();
  }

  @Get('matches')
  @ApiOperation({ summary: 'Get world cup matches' })
  @ApiQuery({ name: 'stage', required: false, description: 'Filter matches by tournament stage' })
  @ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'], description: 'Localization language (es/en)' })
  public async getMatches(
    @Query('stage') stage?: string,
    @Query('lang') lang?: string,
  ) {
    return this.createOkResponse(
      await this.matchesService.getMatches(stage, lang),
    );
  }
}
