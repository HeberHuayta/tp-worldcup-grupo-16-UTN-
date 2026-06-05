import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class SimulationService {
  private readonly apiUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.apiUrl = `${this.configService.get('WORLD_CUP_API_URL')}${this.configService.get('WORLD_CUP_API_BASE_PATH')}`;
  }

  async simulate() {
    const teamId = this.configService.get('TEAM_ID');
    const { data } = await firstValueFrom(
      this.httpService.post(`${this.apiUrl}/world-cup/simulate`, { teamId })
    );
    return data;
  }

  async getCurrentWorldCup(lang: string) {
    const { data } = await firstValueFrom(
      this.httpService.get(`${this.apiUrl}/world-cup/current?lang=${lang}`)
    );
    return data;
  }
}