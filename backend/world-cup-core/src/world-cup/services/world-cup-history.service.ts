import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WorldCupHistoryService {
  private readonly apiUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.apiUrl = `${this.configService.get('WORLD_CUP_API_URL')}${this.configService.get('WORLD_CUP_API_BASE_PATH')}`;
  }

  async getHistory() {
    const { data: idsResponse } = await firstValueFrom(
      this.httpService.get(`${this.apiUrl}/world-cup/history`)
    );

    const ids = idsResponse.data;

    const worldCups = await Promise.all(
      ids.map(async (id: string) => {
        const { data: meta } = await firstValueFrom(
          this.httpService.get(`${this.apiUrl}/world-cup/${id}`)
        );
        const { data: stats } = await firstValueFrom(
          this.httpService.get(`${this.apiUrl}/world-cup/${id}/stats`)
        );
        return {
          id,
          ...meta.data,
          stats: stats.data,
        };
      })
    );

    return worldCups.filter((wc: any) => wc.status === 'ENDED');
  }
}