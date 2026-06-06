import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, catchError, finalize, forkJoin, of, tap } from 'rxjs';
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
            '/final-match/status'
        ).pipe(
            tap((response) => {
                const status = response.data;
                const canStartNewFinal = status.canStartFinal && !status.hasActiveFinal;
                this.updateState({
                    showNoFinalState: canStartNewFinal,
                });

                if (status.hasActiveFinal && status.matchId) {

                    this.loadCurrentFinal(status.matchId);
                }
            }),
            catchError((error) => {
                console.error('Error loading final match status', error);
                this.updateState({ errorMessage: 'Error al cargar el estado de la final' });
                return of(null);
            }),
            finalize(() => this.updateState({ loading: false }))
        ).subscribe();
    }

    private saveMessagesToStorage(matchId: string, messages: any[]): void {
        localStorage.setItem(`final_messages_${matchId}`, JSON.stringify(messages));
    }

    private loadMessagesFromStorage(matchId: string): any[] | null {
        const stored = localStorage.getItem(`final_messages_${matchId}`);
        return stored ? JSON.parse(stored) : null;
    }

    private loadCurrentFinal(matchId: string): void {
        forkJoin({
            final: this.get<FinalChatApiResponse>('/final-match/current'),
            strategies: this.get<any[]>('/final-match/strategies'),
            formations: this.get<any[]>('/final-match/formations'),
        }).pipe(
            tap(({ final, strategies, formations }) => {
            const finalData = final.data;
            
            // 🔄 Recuperar historial guardado
            const savedMessages = this.loadMessagesFromStorage(finalData.matchId);
            
            const strategyCatalog = strategies.data.map(s => ({
                strategy: s.strategy,
                strategyLabel: s.strategy,
                description: s.description,
            }));
            
            const formationCatalog = formations.data.map(f => ({
                formation: f.formation,
                description: f.description,
            }));
            
            this.updateState({
                data: {
                ...finalData,
                messageItems: savedMessages || finalData.messageItems, // Usar guardado o el actual
                strategyCatalog: strategyCatalog,
                formationCatalog: formationCatalog,
                }
            });
            })
        ).subscribe();
    }

    startFinal(): void {
        this.updateState({ starting: true, errorMessage: '', data: null }); // ✅ Resetear
        
        forkJoin({
            final: this.post<FinalChatApiResponse>('/final-match/start', {}),
            strategies: this.get<any[]>('/final-match/strategies'),
            formations: this.get<any[]>('/final-match/formations'),
        }).pipe(
            tap(({ final, strategies, formations }) => {
            const finalData = final.data;
            
            const strategyCatalog = strategies.data.map(s => ({
                strategy: s.strategy,
                strategyLabel: s.strategy,
                description: s.description,
            }));
            
            const formationCatalog = formations.data.map(f => ({
                formation: f.formation,
                description: f.description,
            }));
            
            this.updateState({
                data: {
                ...finalData,
                strategyCatalog: strategyCatalog,
                formationCatalog: formationCatalog,
                messageItems: finalData.messageItems, // ✅ Mensajes iniciales
                },
                showNoFinalState: false,
            });
            }),
            catchError((error) => {
            console.error('❌ Error starting final:', error);
            this.updateState({ errorMessage: 'Error al iniciar la final' });
            return of(null);
            }),
            finalize(() => this.updateState({ starting: false }))
        ).subscribe();
    }

    playTurn(selectedOption: number): void {
        this.updateState({ sending: true, actionErrorMessage: '' });
        
        this.post<FinalChatApiResponse>('/final-match/play', { selectedOption })
            .pipe(
                tap(response => {
                    const currentData = this.viewModel$.value.data;
                    const newData = response.data;
                    
                    // Acumular mensajes
                    const accumulatedMessages = [
                        ...(currentData?.messageItems || []),
                        ...newData.messageItems,
                    ];
                    
                    // Guardar en localStorage
                    this.saveMessagesToStorage(newData.matchId, accumulatedMessages);
                    
                    this.updateState({
                        data: {
                            ...newData,
                            messageItems: accumulatedMessages,
                            strategyCatalog: currentData?.strategyCatalog || [],
                            formationCatalog: currentData?.formationCatalog || [],
                        }
                    });
                }),
                catchError((error) => {
                    const message = error.error?.responseMessage?.message || 'Error al ejecutar la acción';
                    this.updateState({ actionErrorMessage: message });
                    return of(null);
                }),
                finalize(() => this.updateState({ sending: false }))
            ).subscribe();
    }

    

    selectStrategy(strategy: string): void {
        this.post<any>('/final-match/strategies', { strategy })
            .pipe(
            tap(() => {
                // Actualizar el estado localmente (optimista)
                const currentData = this.viewModel$.value.data;
                if (currentData) {
                this.updateState({
                    data: { ...currentData, teamStrategy: strategy, teamStrategyLabel: strategy }
                });
                }
            }),
            catchError(() => {
                this.updateState({ actionErrorMessage: 'Error al cambiar estrategia' });
                return of(null);
            })
            ).subscribe();
    }

    selectFormation(formation: string): void {
        this.post<any>('/final-match/formations', { formation })
            .pipe(
            tap(() => {
                const currentData = this.viewModel$.value.data;
                if (currentData) {
                this.updateState({
                    data: { ...currentData, teamFormation: formation }
                });
                }
            }),
            catchError(() => {
                this.updateState({ actionErrorMessage: 'Error al cambiar formación' });
                return of(null);
            })
            ).subscribe();
    }
}

