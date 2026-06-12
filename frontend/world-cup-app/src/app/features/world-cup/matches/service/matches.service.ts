import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, combineLatest, finalize, map, of, switchMap, tap } from 'rxjs';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { UiVisualsService } from '../../../../core/services/ui-visuals.service';
import { MatchCardApiItem, MatchStageCode, MatchesApiResponse } from '../model/matches-api.interface';
import { MatchesViewModel } from '../model/matches-view-model.interface';

@Injectable({ providedIn: 'root' })
export class MatchesService extends BaseApiService {
  private readonly uiVisualsService = inject(UiVisualsService);

  private readonly pageState: MatchesViewModel = {
    lang: 'es',
    loading: false,
    errorMessage: '',
    showNoSimulationState: false,
    selectedStage: 'ALL',
    stages: [],
    totalMatches: 0,
    playedMatches: 0,
    pendingMatches: 0,
    matches: [],
    searchTerm: '',
    statusFilter: 'ALL',
    filteredMatches: [],
  };

  private hasInitialized = false;

  getViewModel(): MatchesViewModel {
    return this.pageState;
  }

  initialize(): void {
    if (this.hasInitialized) {
      this.loadMatches().subscribe();
      return;
    }

    this.hasInitialized = true;
    this.pageState.lang = this.getCurrentLang();

    combineLatest([
      this.appContextService.currentTeamId$,
      this.appContextService.lang$,
      this.appContextService.worldCupRefresh$,
    ])
      .pipe(
        tap(([, lang]) => (this.pageState.lang = lang === 'en' ? 'en' : 'es')),
        switchMap(() => this.loadMatches()),
      )
      .subscribe();
  }

  selectStage(stage: MatchStageCode): void {
    this.pageState.selectedStage = stage;
    this.loadMatches().subscribe();
  }

  setSearchTerm(term: string): void {
    this.pageState.searchTerm = term || '';
    this.applyFilters();
  }

  setStatusFilter(filter: 'ALL' | 'PLAYED' | 'PENDING'): void {
    this.pageState.statusFilter = filter;
    this.applyFilters();
  }

  private applyFilters(): void {
    const term = this.pageState.searchTerm.toLowerCase().trim();
    const status = this.pageState.statusFilter;

    this.pageState.filteredMatches = this.pageState.matches.filter((m) => {
      const matchesSearch =
        !term ||
        m.homeTeamName.toLowerCase().includes(term) ||
        m.awayTeamName.toLowerCase().includes(term);

      const matchesStatus =
        status === 'ALL' ||
        (status === 'PLAYED' && !m.isPending) ||
        (status === 'PENDING' && m.isPending);

      return matchesSearch && matchesStatus;
    });
  }

  public loadMatches(): Observable<void> {
    const lang = this.getCurrentLang();
    this.pageState.lang = lang;
    this.pageState.loading = true;
    this.pageState.errorMessage = '';

    const params: Record<string, string> = { lang };
    if (this.pageState.selectedStage && this.pageState.selectedStage !== 'ALL') {
      params['stage'] = this.pageState.selectedStage;
    }

    return this.get<MatchesApiResponse>('/world-cup/matches', params).pipe(
      map((response) => response.data),
      tap((data) => {
        this.pageState.stages = data.availableStages || [];
        this.pageState.totalMatches = data.totalMatches || 0;
        this.pageState.playedMatches = data.playedMatches || 0;
        this.pageState.pendingMatches = data.pendingMatches || 0;
        this.pageState.matches = this.normalizeMatches(data.matches || []);
        this.applyFilters();
        this.pageState.showNoSimulationState = false;
      }),
      map(() => undefined),
      catchError((error: HttpErrorResponse) => {
        if (this.isSimulationUnavailableError(error)) {
          this.pageState.matches = [];
          this.pageState.filteredMatches = [];
          this.pageState.showNoSimulationState = true;
          this.pageState.errorMessage = '';
          return of(undefined);
        }

        console.error('❌ Error loading matches:', error);
        this.pageState.matches = [];
        this.pageState.filteredMatches = [];
        this.pageState.showNoSimulationState = false;
        this.pageState.errorMessage = 'No se pudieron cargar los detalles de los partidos.';
        return of(undefined);
      }),
      finalize(() => {
        this.pageState.loading = false;
      }),
    );
  }

  private normalizeMatches(matches: MatchCardApiItem[]): MatchCardApiItem[] {
    return matches.map((m) => ({
      ...m,
      homeFlag: this.uiVisualsService.getTeamFlag(m.homeTeamId),
      awayFlag: this.uiVisualsService.getTeamFlag(m.awayTeamId),
      winnerFlag: m.winnerTeamId ? this.uiVisualsService.getTeamFlag(m.winnerTeamId) : null,
      playerOfMatchFlag: m.playerOfMatchTeamId ? this.uiVisualsService.getTeamFlag(m.playerOfMatchTeamId) : null,
    }));
  }

  private isSimulationUnavailableError(error: HttpErrorResponse): boolean {
    const messageCode = (error?.error as { responseMessage?: { messageCode?: string } } | undefined)
      ?.responseMessage?.messageCode;

    return messageCode === 'WC_SIMULATION_UNAVAILABLE';
  }
}
