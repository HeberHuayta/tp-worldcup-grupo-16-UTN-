import { Component, OnInit } from '@angular/core';
import { WorldCupStatsService } from './service/world-cup-stats.service';
import { WorldCupStatsApiResponse } from './model/world-cup-stats-api.interface';
import { StatsAwardItem } from './model/world-cup-stats-api.interface';

@Component({
  selector: 'app-world-cup-stats-page',
  standalone: false,
  templateUrl: './world-cup-stats.component.html',
  styleUrls: ['./world-cup-stats.component.css'],
})
export class WorldCupStatsPageComponent implements OnInit {

// Estadísticas generales del mundial.
stats: WorldCupStatsApiResponse | null = null;

// Premios oficiales del mundial.
awards: StatsAwardItem[] = [];

  // Permite saber si la consulta sigue en ejecución.
  loading = true;

  // Guarda un mensaje de error en caso de fallar la llamada.
  error = '';

  // Inyección de dependencias del servicio Angular encargado
  // de comunicarse con WorldCupCore.
  constructor(private statsService: WorldCupStatsService) {}

  // Se ejecuta automáticamente cuando el componente es creado.
  ngOnInit(): void {

    // Solicita las estadísticas al backend.
    this.statsService.getStats().subscribe({

      // Se ejecuta cuando la respuesta es exitosa.
      next: (response) => {

        // Guardamos únicamente la sección data de la respuesta.
        this.stats = response.data;
      
        // Una vez obtenidas las estadísticas,
        // consultamos también los premios.
        this.statsService.getAwards().subscribe({
      
          // Guardamos los premios.
          next: (awardsResponse) => {
            this.awards = awardsResponse.data;
            this.loading = false;
          },
            error: () => {
              this.loading = false;
            },
          });
        },
      
        error: () => {
      
          this.error = 'No se pudieron cargar las estadísticas';
      
          this.loading = false;
        },
      });
  }
}