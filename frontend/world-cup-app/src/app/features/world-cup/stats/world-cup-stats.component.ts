import { Component, OnInit } from '@angular/core';
import { WorldCupStatsService } from './service/world-cup-stats.service';

@Component({
  selector: 'app-world-cup-stats-page',
  standalone: false,
  templateUrl: './world-cup-stats.component.html',
  styleUrls: ['./world-cup-stats.component.css'],
})
export class WorldCupStatsPageComponent implements OnInit {

  // Aquí se almacenan las estadísticas recibidas desde el backend.
  stats: any = null;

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

        // Finaliza el estado de carga.
        this.loading = false;
      },

      // Se ejecuta si ocurre algún error HTTP.
      error: () => {

        // Mensaje mostrado al usuario.
        this.error = 'No se pudieron cargar las estadísticas';

        // Finaliza el estado de carga.
        this.loading = false;
      },
    });
  }
}