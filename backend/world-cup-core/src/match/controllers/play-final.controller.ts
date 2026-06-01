import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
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

  @Get('current')
  @ApiOperation({ summary: 'Obtiene la final activa actual / Get the current active final match' })
  @ApiResponse({ status: 200, description: 'Final obtenida correctamente' })
  @ApiResponse({ status: 404, description: 'No hay final activa' })
  async getCurrentFinal(): Promise<unknown> {
    const result = await this.playFinalService.getCurrentFinal();
    return this.createOkResponse(result);
  }

  @Get('status')
  @ApiOperation({ summary: 'Devuelve el estado de la final actual / Get the status of the final match'})
  @ApiResponse({ status: 200, description: 'Estado obtenido correctamente' })
  @ApiResponse({ status: 409, description: 'Conflicto - Mundial no simulado' })
  async getFinalStatus(): Promise<unknown> {
    const result = await this.playFinalService.getFinalStatus();
    return this.createOkResponse(result);
  }

  @Get('strategies')
  @ApiOperation({ summary: 'Devuelve catálogo de estrategias disponibles / Get the catalog of available strategies' })
  @ApiResponse({ status: 200, description: 'Catálogo obtenido correctamente' })
  async getStrategies(): Promise<unknown> {
    const result = await this.playFinalService.getStrategies();
    return this.createOkResponse(result);
  }

  @Get('formations')
  @ApiOperation({ summary: 'Obtiene catálogo de formaciones disponibles' })
  @ApiResponse({ status: 200, description: 'Catálogo obtenido correctamente' })
  async getFormations(): Promise<unknown> {
    const result = await this.playFinalService.getFormations();
    return this.createOkResponse(result);
  }

  @Post('start')
  @ApiOperation({ summary: 'Inicia la final si es posible / Start the final match if possible' })
  @ApiResponse({ status: 200, description: 'Final iniciada correctamente' })
  @ApiResponse({ status: 409, description: 'No se puede iniciar la final' })
  async startFinal(): Promise<unknown> {
    const result = await this.playFinalService.startFinal();
    return this.createOkResponse(result);
  }

  @Post('play')
  @ApiOperation({ summary: 'Ejecuta un turno de la final / Play a turn of the final match' })
  @ApiBody({type: PlayTurnRequest})
  @ApiResponse({ status: 200, description: 'Turno ejecutado correctamente' })
  @ApiResponse({ status: 400, description: 'Opción inválida para este turno' })

  async playFinalTurn(@Body() body: PlayTurnRequest): Promise<unknown> {
    
    const result = await this.playFinalService.playFinalTurn(body.selectedOption);
    return this.createOkResponse(result);
  }

  @Post('select-strategy')
  @ApiOperation({ summary: 'Cambia la estrategia del equipo durante la final / Change the team strategy during the final match' })
  @ApiBody({ type: SelectStrategyRequest })
  @ApiResponse({ status: 200, description: 'Estrategia seleccionada correctamente' })
  @ApiResponse({ status: 400, description: 'Estrategia inválida' })
  async selectStrategy(@Body() body: SelectStrategyRequest): Promise<unknown> {
    const result = await this.playFinalService.selectStrategy(body.strategy);
    return this.createOkResponse(result);
  }

  @Post('select-formation')
  @ApiOperation({ summary: 'Cambia la formación del equipo durante la final / Change the team formation during the final match' })
  @ApiBody({ type: SelectFormationRequest })
  @ApiResponse({ status: 200, description: 'Formación cambiada correctamente' })
  @ApiResponse({ status: 400, description: 'Formación inválida' })
  async selectFormation(@Body() body: SelectFormationRequest): Promise<unknown> {
    const result = await this.playFinalService.selectFormation(body.formation);
    return this.createOkResponse(result);
  }
}
