import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, catchError, finalize, of, tap } from 'rxjs';
import { BaseApiService } from 'src/app/core/services/base-api.service';
import {
    FinalChatApiResponse,
    FinalChatTeamsPreviewApiResponse,
} from '../model/final-chat-api.interface';
import { FinalChatViewModel } from '../model/final-chat-view-model.interface';

@Injectable({ providedIn: 'root' })


export class FinalChatService extends BaseApiService {

    private readonly initialState: FinalChatViewModel = {
        lang: 'es',
        loading: false,
        starting: false,
        sending: false,
        errorMessage: '',
        actionErrorMessage: '',
        showNoFinalState: false,
        data: null,
        teamsPreview: null,
    };

    private viewModel$ = new BehaviorSubject<FinalChatViewModel>(this.initialState);
    
    getViewModel(): Observable<FinalChatViewModel> {
        return this.viewModel$.asObservable();
    }

    private updateState(partial: Partial<FinalChatViewModel>): void {
        const current = this.viewModel$.value;
        const newState = { ...current, ...partial };
        this.viewModel$.next(newState);
    }

    initialize(): void {
        this.updateState({ loading: true, errorMessage: '', });
        this.loadStatus();
    }
    private loadStatus(): void {
        this.get<{ canStartFinal: boolean; hasActiveFinal: boolean; matchId: string | null }>(
            'final/status'
        ).pipe(
            tap((response) => {
                const status = response.data;
                this.updateState({
                    showNoFinalState: !status.canStartFinal && !status.hasActiveFinal,
                });

                if (status.hasActiveFinal && status.matchId) {
                    this.loadCurrentFinal(status.matchId);
                }
            }),
            catchError((error) => {
                this.updateState({ errorMessage: 'Error al cargar el estado de la final' });
                return of(null);
            }),
            finalize(() => this.updateState({ loading: false }))
        ).subscribe
    }
    private loadCurrentFinal(matchId: string): void {
        this.get<FinalChatApiResponse>('final-match/current')
            .pipe(
            tap(response => {
                this.updateState({ data: response.data });
            }),
            catchError(() => {
                this.updateState({ errorMessage: 'Error al cargar la final activa' });
                return of(null);
            })
            ).subscribe();
    }
}

