import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PlayFinalService } from '../services/play-final.service';
import { AbstractController } from '../../basic/abstract.controller';

@ApiTags('final-match')
@Controller('final-match')
export class PlayFinalController extends AbstractController{
  // TODO: Se debe implementar el controlador y el servicio correspondiente. On it
  constructor(private readonly playFinalService: PlayFinalService) {
    super();
  }

  @Get('status')
  @ApiOperation({ summary: 'Obtiene el estado de la final actual / Get the status of the final match' })
  async getFinalStatus(): Promise<unknown> {
    const result = await this.playFinalService.getFinalStatus();
    return this.createOkResponse(result);
  }
}
