import { Injectable } from '@nestjs/common';
import { AdminService } from '../admin/admin.service';
import { AbstractBaseService } from './abstract-base.service';
import { LanguageEnum } from './model/language.enum';
import { WorldCupApiService } from './world-cup-api.service';
import type { GameDictionaryApiResponse, SquadPlayerApiItem } from '../teams/services/model/squad-service.interface';
import type { TeamHistoryApiResponse } from '../teams/services/model/team-history-service.interface';
import type {
  CurrentWorldCupApiResponse,
  TeamCatalogApiItem,
  TeamStatsApiResponse,
} from '../world-cup/services/model/simulation-service.interface';
import { StartFinalResponse } from './model/world-cup-start-final';
import { Strategy } from './model/world-cup-strategy.types';
import { Formation } from './model/world-cup-formation.types';
import { SelectStrategyResponse } from './model/world-cup-selectStrategyResp';
import { SelectFormationResponse } from './model/world-cup-selectFormationResp';
import { FinalChatApiResponse } from 'src/match/services/model/finalChatApiResponse.interface';
import type {
  RivalCoachApiItem,
  RivalTeamApiItem,
  TeamRivalApiItem,
} from 'src/teams/services/model/rivals-service.interface';

@Injectable()
export class WorldCupFeatureApiService extends AbstractBaseService {
  constructor(
    worldCupApiService: WorldCupApiService,
    adminService: AdminService,
  ) {
    super(adminService, worldCupApiService);
  }

  public getCurrentTeamId(): string {
    return super.getCurrentTeamId();
  }

  public getCurrentLang(): LanguageEnum {
    return super.getCurrentLang();
  }

  public async getTeamPlayers(teamId: string, lang?: string): Promise<SquadPlayerApiItem[]> {
    return this.getEndpointData<SquadPlayerApiItem[]>(`/teams/${teamId}/players`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getGameDictionary(lang?: string): Promise<GameDictionaryApiResponse> {
    return this.getEndpointData<GameDictionaryApiResponse>('/reference/game-dictionary', {
      lang: this.resolveLang(lang),
    });
  }

  public async getTeamHistory(teamId: string, lang?: string): Promise<TeamHistoryApiResponse> {
    return this.getEndpointData<TeamHistoryApiResponse>(`/teams/${teamId}/history`, {
      lang: this.resolveLang(lang),
    });
  }

  public async listTeams(teamId?: string, name?: string): Promise<TeamCatalogApiItem[]> {
    return this.getEndpointData<TeamCatalogApiItem[]>('/teams', {
      teamId: teamId?.trim().toLowerCase(),
      name: name?.trim(),
    });
  }

  public async getTeamStats(teamId: string, lang?: string): Promise<TeamStatsApiResponse> {
    return this.getEndpointData<TeamStatsApiResponse>(`/teams/${teamId}/stats`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getCurrentWorldCup(lang?: string): Promise<CurrentWorldCupApiResponse> {
    return this.getEndpointData<CurrentWorldCupApiResponse>('/world-cup/current', {
      lang: this.resolveLang(lang),
    });
  }

  public async getMatchStats(matchId: string, lang?: string): Promise<FinalChatApiResponse> {
    return this.getEndpointData<FinalChatApiResponse>(`/match/${matchId}/stats`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getStrategies(lang?: string): Promise<Strategy[]> {
    return this.getEndpointData<Strategy[]>('/match/strategies', {
      lang: this.resolveLang(lang),
    });
  }

  public async getFormations(lang?: string): Promise<Formation[]> {
    return this.getEndpointData<Formation[]>('/match/formations', {
      lang: this.resolveLang(lang),
    });
  }

  public async simulateWorldCup(teamId: string, lang?: string): Promise<CurrentWorldCupApiResponse> {
    return this.postEndpointData<CurrentWorldCupApiResponse>('/world-cup/simulate', {
      teamId,
      lang: this.resolveLang(lang),
    });
  }

  public async startFinal(teamId: string, lang?: string): Promise<StartFinalResponse> {
    return this.postEndpointData<StartFinalResponse>('/match/start-final', {
      teamId,
      lang: this.resolveLang(lang),
    });
  }

  public async playFinalTurn(selectedOption: number, lang?: string): Promise<StartFinalResponse> {
    return this.postEndpointData<StartFinalResponse>('/match/play', {
      selectedOption,
      lang: this.resolveLang(lang),
    });
  }

  public async selectStrategy(strategy: string, lang?: string): Promise<SelectStrategyResponse> {
    const teamId = this.getCurrentTeamId();

    return this.postEndpointData<SelectStrategyResponse>('/match/select-strategy', {
      teamId,
      strategy,
      lang: this.resolveLang(lang),
    });
  }

  public async selectFormation(formation: string, lang?: string): Promise<SelectFormationResponse> {
    const teamId = this.getCurrentTeamId();

    return this.postEndpointData<SelectFormationResponse>('/match/select-formation', {
      teamId,
      formation,
      lang: this.resolveLang(lang),
    });
  }

  public async getTeamRivals(teamId: string, lang?: string): Promise<TeamRivalApiItem[]> {
    return this.getEndpointData<TeamRivalApiItem[]>(`/teams/${teamId}/rivals`, {
      lang: this.resolveLang(lang),
    });
  }

  public async getTeamById(teamId: string): Promise<RivalTeamApiItem | null> {
    const teams = await this.getEndpointData<RivalTeamApiItem[]>('/teams', {
      teamId: teamId.trim().toLowerCase(),
    });

    return Array.isArray(teams) ? teams[0] ?? null : null;
  }

  public async getTeamCoach(teamId: string): Promise<RivalCoachApiItem | null> {
    const coaches = await this.getEndpointData<RivalCoachApiItem[]>('/teams/coaches', {
      teamId: teamId.trim().toLowerCase(),
    });

    return Array.isArray(coaches) ? coaches[0] ?? null : null;
  }
}