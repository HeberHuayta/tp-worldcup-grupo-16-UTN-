import { Injectable } from '@nestjs/common';
import { AdminService } from 'src/admin/admin.service';
import { Formation } from 'src/basic/model/world-cup-formation.types';
import { SelectFormationResponse } from 'src/basic/model/world-cup-selectFormationResp';
import { SelectStrategyResponse } from 'src/basic/model/world-cup-selectStrategyResp';
import { StartFinalResponse } from 'src/basic/model/world-cup-start-final';
import { Strategy } from 'src/basic/model/world-cup-strategy.types';
import { WorldCupFeatureApiService } from 'src/basic/world-cup-feature-api.service';
import { FinalChatApiResponse } from './model/finalChatApiResponse.interface';

@Injectable()
export class PlayFinalService {
  // TODO: Se debe implementar el controlador y el servicio correspondiente. On it
  constructor(
    private readonly adminService: AdminService,
    private readonly worldCupApi: WorldCupFeatureApiService,
  ) {}

  async getCurrentFinal(): Promise<FinalChatApiResponse  | null>{
    const currentWorldCup = await this.worldCupApi.getCurrentWorldCup();

    if (!currentWorldCup.hasActiveFinal) {
      return null;
    }
    //Typeficación muy estricta, garantizamos que el front reciba su formato esperado sin alterar la estructura.
    return this.startFinal() as unknown as FinalChatApiResponse;
  }

  async getFinalStatus(): Promise<{
    canStartFinal: boolean;
    hasActiveFinal: boolean;
    matchId: string | null;
  }> {
    try{
      // Primero extraemos el estado actual del mundial desde la API
    const currentWorldCup = await this.worldCupApi.getCurrentWorldCup();
    // Sacamos solo lo que necesitamos enviar al front (de momento)
    return {
      canStartFinal: currentWorldCup.canStartFinal ?? false,
      hasActiveFinal: currentWorldCup.hasActiveFinal ?? false,
      matchId: currentWorldCup.finalMatchId ?? null, 
    };
    } catch (error) {
      // Saffty return
      return {
        canStartFinal: false,
        hasActiveFinal: false,
        matchId: null, 
      };
    }
  }
  
  async getStrategies(): Promise <Strategy[]>{
      const lang = this.adminService.getCurrentLang();
      return this.worldCupApi.getStrategies(lang);
  }

  async getFormations(): Promise<Formation[]> {
    const lang = this.adminService.getCurrentLang();
    return this.worldCupApi.getFormations(lang);
  }

  async startFinal(): Promise< StartFinalResponse >{
    const teamId = this.adminService.getCurrentTeamId();
    const lang = this.adminService.getCurrentLang();

    // Llamada a WorldCupAPI con los datos desde el .env & la acción del front
    const response = await this.worldCupApi.startFinal(teamId, lang);

    return response;
  } 

  async playFinalTurn(selectedOption: number): Promise<StartFinalResponse> {
    const lang = this.adminService.getCurrentLang();
      console.log('Lang actual:', lang);  // ← Ver qué imprime

    return this.worldCupApi.playFinalTurn(selectedOption, lang);
  }

  async selectStrategy(strategy: string): Promise<SelectStrategyResponse> {
    const lang = this.adminService.getCurrentLang();
    return this.worldCupApi.selectStrategy(strategy, lang);
  }

  async selectFormation(formation: string): Promise<SelectFormationResponse> {
    const lang = this.adminService.getCurrentLang();
    return this.worldCupApi.selectFormation(formation, lang);
  }
}