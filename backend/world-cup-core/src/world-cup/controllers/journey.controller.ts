import { Controller, Get, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { JourneyService } from '../services/journey.service';

@ApiTags('world-cup')
@Controller('world-cup')
export class JourneyController {
  constructor(private readonly journeyService: JourneyService) {}

  @Get('journey')
  @ApiQuery({
    name: 'lang',
    required: false,
    enum: ['en', 'es'],
    description: 'Idioma opcional del resumen (por defecto es).',
  })
  async getJourney(@Query('lang') lang?: string) {
    return this.journeyService.getJourney(lang);
  }
}

  // TODO: Se debe implementar el controlador y el servicio correspondiente.

