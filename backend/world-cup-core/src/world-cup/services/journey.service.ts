import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom} from 'rxjs';

@Injectable()
export class JourneyService {
  constructor(private readonly httpService: HttpService) {}

  async getJourney(lang?: string) {
    const teamId = process.env.TEAM_ID!;
    const appLang = lang || process.env.APP_LANG || 'es';

    try {
      const response = await lastValueFrom(
        this.httpService.get(
          `https://localhost:5101/world-cup/current/teams/${teamId}/journey?lang=${appLang}`,
        ),
      );
      return response.data;
    } catch (error) {
      return {
        success: false,
        responseMessage: {
          messageCode: 'WC_JOURNEY_UNAVAILABLE',
          mesaage: 'Journey no disponible, simular primero el mundial',
        },
        data: null,
      };
    }
    }
  }
  // TODO: Se debe implementar el controlador y el servicio correspondiente.