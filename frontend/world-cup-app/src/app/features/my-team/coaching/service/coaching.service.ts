import { Injectable } from '@angular/core';
import { Observable, catchError, finalize, map, of, tap } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';

interface CoachingData {
    coach: string;
    captain: string;
    strategy: string;
    formation: string;
    rating: number;
    loading: boolean;
    errorMessage: string;
}

@Injectable({ providedIn: 'root' })
export class CoachingService extends BaseApiService {

    private readonly pageState: CoachingData = {
        coach: '',
        captain: '',
        strategy: '',
        formation: '',
        rating: 0,
        loading: false,
        errorMessage: '',
    };

    private hasInitialized = false;

    getViewModel(): CoachingData {
        return this.pageState;
    }

    initialize(): void {
        if (this.hasInitialized) {
            this.loadCoaching().subscribe();
            return;
        }
        this.hasInitialized = true;
        this.loadCoaching().subscribe();
    }

    private loadCoaching(): Observable<void> {
        const lang = this.getCurrentLang();
        this.pageState.loading = true;
        this.pageState.errorMessage = '';

        return this.get<any>('/my-team/coaching', { lang }).pipe(
            map((response: any) => response.data),
            tap((payload: CoachingData) => {
                this.pageState.coach = payload?.coach ?? '';
                this.pageState.captain = payload?.captain ?? '';
                this.pageState.strategy = payload?.strategy ?? '';
                this.pageState.formation = payload?.formation ?? '';
                this.pageState.rating = payload?.rating ?? 0;
            }),
            map(() => undefined),
            catchError(() => {
                this.pageState.errorMessage = 'No se pudo cargar el cuerpo técnico. Intenta nuevamente.';
                return of(undefined);
            }),
            finalize(() => (this.pageState.loading = false)),
        );
    }
}