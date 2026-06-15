import { Injectable, HttpException } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { WorldCupApiService } from '../../basic/world-cup-api.service';
import { JourneyApiResponse, JourneyMatchApi } from './model/journey-api.interface';
import { JourneyViewModel } from './model/journey-view-model.interface';

@Injectable()
export class JourneyService extends AbstractBaseService {
  constructor(
    protected readonly adminService: AdminService,
    protected readonly worldCupApiService: WorldCupApiService,
  ) {
    super(adminService, worldCupApiService);
  }

  async getJourney(lang?: string): Promise<JourneyViewModel> {
    const teamId = this.getCurrentTeamId();
    const selectedLang = this.resolveLang(lang);

    try {
      const data = await this.getEndpointData<JourneyApiResponse>(
        `/world-cup/current/teams/${teamId}/journey`,
        { lang: selectedLang },
      );

      return {
        stage: data.stage,
        summary: data.summary,
        totalMatches: data.matches.length,
        champion: !!data.stage && (
          data.stage.toUpperCase() === 'CAMPEÓN' ||
          data.stage.toUpperCase() === 'CAMPEON'
        ),
        matches: data.matches.map((match: JourneyMatchApi) => ({
          stage: match.stage,
          rival: match.rival.name,
          flag: match.rival.flag,
          score: match.played
            ? `${match.goalsFor}-${match.goalsAgainst}`
            : 'Pendiente',
          resolution: match.played ? match.resolution : 'Pendiente',
          result: match.played ? match.result : 'Pendiente',
        })),
      };
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'status' in error) {
        const status = (error as { status?: number }).status;
        if (status === 404 || status === 409) {
          throw new HttpException(
            {
              messageCode: 'WC_JOURNEY_UNAVAILABLE',
              message: 'No hay mundial simulado, primero debe ejecutarse la simulación',
            },
            409
          );
        }
      }
      throw error;
    }
  }
}

// TODO: Se debe implementar el controlador y el servicio correspondiente.
