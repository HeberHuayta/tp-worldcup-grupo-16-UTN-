import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WorldCupStatsService {

  // URL del endpoint del WorldCupCore encargado
  // de devolver las estadísticas del mundial.
  private apiUrl =
    'http://localhost:4101/worldCupCore/world-cup/stats';

  // Inyección del cliente HTTP de Angular.
  // Se utiliza para realizar solicitudes GET, POST, PUT, DELETE, etc.
  constructor(private http: HttpClient) {}

  // Obtiene las estadísticas del backend.
  // Devuelve un Observable para que el componente
  // pueda suscribirse y reaccionar cuando llegue la respuesta.
  getStats(): Observable<any> {

    // Realiza una petición HTTP GET al endpoint configurado.
    return this.http.get<any>(this.apiUrl);
  }
}