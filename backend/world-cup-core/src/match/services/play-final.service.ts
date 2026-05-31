import { Injectable } from '@nestjs/common';
import { AdminService } from 'src/admin/admin.service';
import { WorldCupFeatureApiService } from 'src/basic/world-cup-feature-api.service';

@Injectable()
export class PlayFinalService {
  // TODO: Se debe implementar el controlador y el servicio correspondiente. On it
  constructor(
    private readonly adminService: AdminService,
    private readonly worldCupApi: WorldCupFeatureApiService,
  ) {}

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
}
