import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PlayFinalService } from '../services/play-final.service';
import { AbstractController } from '../../basic/abstract.controller';
import { PlayTurnRequest } from './request/play-turn.request';
import { SelectStrategyRequest } from './request/select-strategy.request';
import { SelectFormationRequest } from './request/select-formation.request';

@ApiTags('final-match')
@Controller('final-match')
export class PlayFinalController extends AbstractController{
  // TODO: Se debe implementar el controlador y el servicio correspondiente. On it
  constructor(private readonly playFinalService: PlayFinalService) {
    super();
  }

  @Get('status')
  @ApiOperation({ summary: 'Devuelve el estado de la final actual / Get the status of the final match' })
  async getFinalStatus(): Promise<unknown> {
    const result = await this.playFinalService.getFinalStatus();
    return this.createOkResponse(result);
  }

  @Get('strategies')
  @ApiOperation({ summary: 'Devuelve catálogo de estrategias disponibles / Get the catalog of available strategies' })
  async getStrategies(): Promise<unknown> {
    const result = await this.playFinalService.getStrategies();
    return this.createOkResponse(result);
  }

  @Get('formations')
  @ApiOperation({ summary: 'Obtiene catálogo de formaciones disponibles' })
  async getFormations(): Promise<unknown> {
    const result = await this.playFinalService.getFormations();
    return this.createOkResponse(result);
  }
  @Post('start')
  @ApiOperation({ summary: 'Inicia la final si es posible / Start the final match if possible' })
  async startFinal(): Promise<unknown> {
    const result = await this.playFinalService.startFinal();
    return this.createOkResponse(result);
  }

  @Post('play')
  @ApiOperation({ summary: 'Ejecuta un turno de la final / Play a turn of the final match' })
  @ApiBody({type: PlayTurnRequest})
  async playFinalTurn(@Body() body: PlayTurnRequest): Promise<unknown> {
    
    const result = await this.playFinalService.playFinalTurn(body.selectedOption);
    return this.createOkResponse(result);
  }

  @Post('select-strategy')
  @ApiOperation({ summary: 'Cambia la estrategia del equipo durante la final / Change the team strategy during the final match' })
  @ApiBody({ type: SelectStrategyRequest })
  async selectStrategy(@Body() body: SelectStrategyRequest): Promise<unknown> {
    const result = await this.playFinalService.selectStrategy(body.strategy);
    return this.createOkResponse(result);
  }

  @Post('select-formation')
  @ApiOperation({ summary: 'Cambia la formación del equipo durante la final / Change the team formation during the final match' })
  @ApiBody({ type: SelectFormationRequest })
  async selectFormation(@Body() body: SelectFormationRequest): Promise<unknown> {
    const result = await this.playFinalService.selectFormation(body.formation);
    return this.createOkResponse(result);
  }
}
