import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interfaces tipadas para evitar el uso de any.
import {
  WorldCupStatsApiResponse,
  StatsAwardItem,
} from '../model/world-cup-stats-api.interface';

@Injectable({
  providedIn: 'root',
})
export class WorldCupStatsService {

  // Endpoint de estadísticas generales.
  private apiUrl =
    'http://localhost:4101/worldCupCore/world-cup/stats';

  // Endpoint de premios del mundial.
  private awardsUrl =
    'http://localhost:4101/worldCupCore/world-cup/awards';

  // Inyección del cliente HTTP de Angular.
  constructor(private http: HttpClient) {}

  /**
   * Obtiene las estadísticas generales del mundial.
   * Devuelve la respuesta tipada para evitar any.
   */
  getStats(): Observable<{
    data: WorldCupStatsApiResponse;
  }> {

    return this.http.get<{
      data: WorldCupStatsApiResponse;
    }>(this.apiUrl);
  }

  /**
   * Obtiene los premios oficiales del mundial.
   */
  getAwards(): Observable<{
    data: StatsAwardItem[];
  }> {

    return this.http.get<{
      data: StatsAwardItem[];
    }>(this.awardsUrl);
  }
}