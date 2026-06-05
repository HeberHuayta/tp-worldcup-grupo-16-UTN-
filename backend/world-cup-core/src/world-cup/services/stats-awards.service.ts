/* import { Injectable } from '@nestjs/common';

@Injectable()
export class StatsAwardsService {
  // TODO: Se debe implementar el controlador y el servicio correspondiente.
}
*/

import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class StatsAwardsService {
  constructor(private readonly httpService: HttpService) {}

  async getStats() {
    const response = await lastValueFrom(
      this.httpService.get(
        'http://localhost:5101/worldCup/world-cup/current/stats',
      ),
    );

    return response.data;
  }

  async getAwards() {
    const response = await lastValueFrom(
      this.httpService.get(
        'http://localhost:5101/worldCup/world-cup/current/awards',
      ),
    );

    return response.data;
  }
}