import {Controller, Get, Query} from '@nestjs/common';
import {ApiOperation, ApiQuery, ApiTags} from '@nestjs/swagger';
import {AbstractController} from '../../basic/abstract.controller';
import {CoachingService} from '../services/coaching.service';

@ApiTags('my-team')
@Controller('my-team')

export class CoachingController extends AbstractController {
  constructor(private readonly coachingService: CoachingService) {
    super();
  }
  @Get('coaching')
  @ApiOperation({summary: 'Obtiene la información del cuerpo técnico del equipo'})
  @ApiQuery({name: 'lang', required: false, description: 'Idioma para la respuesta (ejemplo: en, es)'})
  public async getCoaching(@Query('lang') lang?: string): Promise<unknown> {
    return this.createOkResponse(await this.coachingService.getCoaching(lang));
  }
}