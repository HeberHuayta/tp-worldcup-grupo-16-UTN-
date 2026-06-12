import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WorldCupHistoryService {
  private apiUrl = 'http://localhost:4101/worldCupCore/world-cup/history';

  constructor(private http: HttpClient) {}

  getHistory(): Observable<any[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map((response) => response.data)
    );
  }
}