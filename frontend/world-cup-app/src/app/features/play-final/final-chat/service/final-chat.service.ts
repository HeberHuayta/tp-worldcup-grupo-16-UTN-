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
            console.log('📊 Status response:', status);
            
            // Caso 1: Hay una final activa → cargarla
            if (status.hasActiveFinal && status.matchId) {
                console.log('🎮 Final activa detectada, cargando...');
                this.loadCurrentFinal(status.matchId);
                return;
            }
            
            // Caso 2: No hay final activa, pero hay una final guardada (terminada)
            const lastFinal = this.loadLastFinishedFinal();
            if (lastFinal && lastFinal.data) {
                console.log('📂 Cargando última final jugada:', lastFinal.matchId);
                
                // Obtener catálogos para la vista
                forkJoin({
                strategies: this.get<any[]>('/final-match/strategies'),
                formations: this.get<any[]>('/final-match/formations'),
                }).pipe(
                tap(({ strategies, formations }) => {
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
                        ...lastFinal.data,
                        messageItems: lastFinal.messageItems || lastFinal.data.messageItems,
                        strategyCatalog: strategyCatalog,
                        formationCatalog: formationCatalog,
                        isFinished: true, // Asegurar que se muestre como finalizado
                    },
                    showNoFinalState: false,
                    loading: false,
                    });
                })
                ).subscribe();
                return;
            }
            
            // Caso 3: No hay final activa ni guardada → mostrar mensaje "sin final"
            const canStartNewFinal = status.canStartFinal && !status.hasActiveFinal;
            console.log('🎮 Sin final disponible, canStartNewFinal:', canStartNewFinal);
            
            this.updateState({
                showNoFinalState: canStartNewFinal,
                data: null,
                loading: false,
            });
            }),
            catchError((error) => {
            console.error('Error loading final match status', error);
            this.updateState({ 
                errorMessage: 'Error al cargar el estado de la final',
                loading: false 
            });
            return of(null);
            })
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
        console.log('🔄 Cargando final actual con matchId:', matchId);
        forkJoin({
            final: this.get<FinalChatApiResponse>('/final-match/current'),
            strategies: this.get<any[]>('/final-match/strategies'),
            formations: this.get<any[]>('/final-match/formations'),
        }).pipe(
            tap(({ final, strategies, formations }) => {
            const finalData = final.data;
            if (!finalData) {
                console.warn('⚠️ No hay datos de final actual');
                this.updateState({ data: null, showNoFinalState: true });
                return;
            }
            
            const userTeamId = finalData.teamId;
            let savedMessages = this.loadMessagesFromStorage(finalData.matchId);
            
            // Si no hay mensajes guardados, usar los actuales y filtrar marcadores
            if (!savedMessages) {
                savedMessages = this.filterScoreMessages(finalData.messageItems);
            }
            
            const strategyCatalog = strategies.data.map(s => ({
                strategy: s.strategy,
                strategyLabel: s.strategy,
                description: s.description,
            }));
            
            const formationCatalog = formations.data.map(f => ({
                formation: f.formation,
                description: f.description,
            }));

            const messagesWithRole = this.addBubbleRole(savedMessages, userTeamId);
            
            this.updateState({
                data: {
                ...finalData,
                messageItems: messagesWithRole,
                strategyCatalog: strategyCatalog,
                formationCatalog: formationCatalog,
                },
                showNoFinalState: false,
            });
            }),
            catchError((error) => {
            console.error('❌ Error loading current final or catalogs:', error);
            this.updateState({ errorMessage: 'Error al cargar la final activa' });
            return of(null);
            })
        ).subscribe();
    }

    private addBubbleRole(messages: any[], userTeamId: string | undefined): any[] {
        return messages.map(msg => {
            // Determinar bubbleRole según la lógica definida
            let bubbleRole: 'user' | 'system' = 'system';
            
            // Solo los mensajes de tipo PLAYER_ACTION del equipo del usuario van a la derecha
            if (msg.type === 'PLAYER_ACTION' && msg.teamId === userTeamId) {
            bubbleRole = 'user';
            }
            
            return {
            ...msg,
            bubbleRole: bubbleRole,
            icon: bubbleRole === 'user' ? '👤' : this.getIconForMessageType(msg.type)
            };
        });
    }

    private getIconForMessageType(type: string): string {
        const iconMap: Record<string, string> = {
            'PLAYER_ACTION': '🎮',
            'CONTEXT': '📢',
            'RESULT': '⚽',
            'RESTART': '🔄',
            'OPPONENT_REACTION': '🤔',
            'INJURY': '🩺',
            'SUBSTITUTION': '🔄',
            'INFO': 'ℹ️'
        };
        return iconMap[type] || '⚽';
    }
    
    private filterScoreMessages(messages: any[]): any[] {
        return messages.filter(msg => {
            // Filtrar solo si es tipo INFO y contiene "Marcador:"
            if (msg.type === 'INFO' && msg.text?.includes('Marcador:')) {
            console.log('🔇 Filtrado mensaje de marcador:', msg.text);
            return false;
            }
            return true;
        });
    }
    private filterUserMessages(messages: any[], userTeamId: string | undefined): any[] {
        return messages.filter(msg => {
            // Filtrar mensajes de marcador (ruido visual innecesario)
            if (msg.type === 'INFO' && msg.text?.includes('Marcador:')) {
            return false;
            }
            
            // Los mensajes del sistema (relator) siempre se muestran
            if (msg.teamId !== userTeamId) return true;
            
            // Del usuario, solo mostrar la acción que eligió (tipo PLAYER_ACTION)
            return msg.type === 'PLAYER_ACTION';
        });
    }

    startFinal(): void {
        localStorage.removeItem('last_finished_final');
        this.updateState({ starting: true, errorMessage: '', data: null });
        
        forkJoin({
            final: this.post<FinalChatApiResponse>('/final-match/start', {}),
            strategies: this.get<any[]>('/final-match/strategies'),
            formations: this.get<any[]>('/final-match/formations'),
        }).pipe(
            tap(({ final, strategies, formations }) => {
            const finalData = final.data;
            const userTeamId = finalData.teamId;
            
            // Filtrar mensajes de marcador
            const filteredMessages = this.filterScoreMessages(finalData.messageItems);
            const messagesWithRole = this.addBubbleRole(filteredMessages, userTeamId);
            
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
                messageItems: messagesWithRole,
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
                const userTeamId = newData.teamId || currentData?.teamId;
                
                // Filtrar mensajes de marcador de los nuevos mensajes
                const filteredNewMessages = this.filterScoreMessages(newData.messageItems);
                const newMessagesWithRole = this.addBubbleRole(filteredNewMessages, userTeamId);
                
                const accumulatedMessages = [
                ...(currentData?.messageItems || []),
                ...newMessagesWithRole,
                ];
                
                this.saveMessagesToStorage(newData.matchId, accumulatedMessages);
                
                if (newData.isFinished) {
                this.saveLastFinishedFinal({
                    matchId: newData.matchId,
                    data: newData,
                    messageItems: accumulatedMessages,
                    timestamp: Date.now()
                });
                }
                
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
        this.post<any>('/final-match/select-strategy', { strategy })
            .pipe(
            tap(() => {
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
        this.post<any>('/final-match/select-formation', { formation })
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

    private saveLastFinishedFinal(finalData: any): void {
        localStorage.setItem('last_finished_final', JSON.stringify(finalData));
        console.log('💾 Última final guardada en localStorage:', finalData.matchId);
    }

    private loadLastFinishedFinal(): any | null {
        const stored = localStorage.getItem('last_finished_final');
        if (stored) {
            const parsed = JSON.parse(stored);
            console.log('📂 Última final cargada de localStorage:', parsed.matchId);
            return parsed;
        }
        console.log('📂 No hay última final guardada');
        return null;
    }
}

