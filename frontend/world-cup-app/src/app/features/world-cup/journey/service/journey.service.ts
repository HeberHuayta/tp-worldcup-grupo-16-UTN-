import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JourneyApiResponse } from '../model/journey-api.interface';


@Injectable({ providedIn: 'root' })
export class JourneyService {
    constructor(private http: HttpClient) {}

    getJourney(lang: 'es' | 'en' = 'es'): Observable<JourneyApiResponse> {
        return this.http.get<JourneyApiResponse>(
            `/worldCupCore/world-cup/journey?lang=${lang}`
        );
    }
}
