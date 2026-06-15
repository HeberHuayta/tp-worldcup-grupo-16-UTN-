import { Injectable } from '@nestjs/common';
import { AdminService } from 'src/admin/admin.service';
import { Formation } from 'src/basic/model/world-cup-formation.types';
import { SelectFormationResponse } from 'src/basic/model/world-cup-selectFormationResp';
import { SelectStrategyResponse } from 'src/basic/model/world-cup-selectStrategyResp';
import { StartFinalResponse } from 'src/basic/model/world-cup-start-final';
import { Strategy } from 'src/basic/model/world-cup-strategy.types';
import { WorldCupFeatureApiService } from 'src/basic/world-cup-feature-api.service';
import { FinalChatApiResponse } from './model/finalChatApiResponse.interface';

@Injectable()
export class PlayFinalService {
  constructor(
    private readonly adminService: AdminService,
    private readonly worldCupApi: WorldCupFeatureApiService,
  ) {}

  async getCurrentFinal(): Promise<FinalChatApiResponse | null> {
    const currentWorldCup = await this.worldCupApi.getCurrentWorldCup();

    if (!currentWorldCup.hasActiveFinal) {
      return null;
    }
    
    return this.startFinal();
  }

  async getFinalStatus(): Promise<{
    canStartFinal: boolean;
    hasActiveFinal: boolean;
    matchId: string | null;
  }> {
    try {
      const currentWorldCup = await this.worldCupApi.getCurrentWorldCup();
      return {
        canStartFinal: currentWorldCup.canStartFinal ?? false,
        hasActiveFinal: currentWorldCup.hasActiveFinal ?? false,
        matchId: currentWorldCup.finalMatchId ?? null,
      };
    } catch (error) {
      return {
        canStartFinal: false,
        hasActiveFinal: false,
        matchId: null,
      };
    }
  }

  async getStrategies(): Promise<Strategy[]> {
    const lang = this.adminService.getCurrentLang();
    return this.worldCupApi.getStrategies(lang);
  }

  async getFormations(): Promise<Formation[]> {
    const lang = this.adminService.getCurrentLang();
    return this.worldCupApi.getFormations(lang);
  }

  async startFinal(): Promise<FinalChatApiResponse> {
    const teamId = this.adminService.getCurrentTeamId();
    const lang = this.adminService.getCurrentLang();

    const rawResponse = await this.worldCupApi.startFinal(teamId, lang);
    
    const [strategies, formations] = await Promise.all([
      this.worldCupApi.getStrategies(lang),
      this.worldCupApi.getFormations(lang),
    ]);
    
    return this.transformToFinalChatResponse(rawResponse, strategies, formations, lang);
  }

  async playFinalTurn(selectedOption: number): Promise<FinalChatApiResponse> {
    const lang = this.adminService.getCurrentLang();
    
    const rawResponse = await this.worldCupApi.playFinalTurn(selectedOption, lang);
    
    const [strategies, formations] = await Promise.all([
      this.worldCupApi.getStrategies(lang),
      this.worldCupApi.getFormations(lang),
    ]);
    
    return this.transformToFinalChatResponse(rawResponse, strategies, formations, lang);
  }

  async selectStrategy(strategy: string): Promise<SelectStrategyResponse> {
    const lang = this.adminService.getCurrentLang();
    return this.worldCupApi.selectStrategy(strategy, lang);
  }

  async selectFormation(formation: string): Promise<SelectFormationResponse> {
    const lang = this.adminService.getCurrentLang();
    return this.worldCupApi.selectFormation(formation, lang);
  }


// Métodos de transformación Privados:
private transformToFinalChatResponse(
  rawResponse: StartFinalResponse,
  strategies: Strategy[],
  formations: Formation[],
  lang: string,
): FinalChatApiResponse {
    const teamId = this.adminService.getCurrentTeamId();

    return {
      teamId: rawResponse.teamId,
      opponentId: rawResponse.opponentId,
      lang: lang as 'es' | 'en',
      matchId: rawResponse.matchId,
      isFinished: rawResponse.isFinished,
      result: rawResponse.result || null,
      minute: rawResponse.minute,
      turn: rawResponse.turn,
      score: rawResponse.score,
      zone: rawResponse.zone,
      zoneLabel: this.getZoneLabel(rawResponse.zone),
      possession: rawResponse.possession,
      ballCarrier: rawResponse.ballCarrier || '',
      eventType: rawResponse.eventType,
      eventTypeLabel: rawResponse.eventType,
      teamName: rawResponse.teamName,
      teamFlag: this.getFlagEmoji(rawResponse.teamId),
      opponentName: rawResponse.opponentName,
      opponentFlag: this.getFlagEmoji(rawResponse.opponentId),
      teamCoachName: rawResponse.teamCoachName,
      teamCoachProfile: rawResponse.teamCoachProfile,
      teamStrategy: rawResponse.teamStrategy,
      teamStrategyLabel: rawResponse.teamStrategy,
      teamFormation: rawResponse.teamFormation,
      opponentCoachName: rawResponse.opponentCoachName,
      opponentCoachProfile: rawResponse.opponentCoachProfile,
      opponentStrategy: rawResponse.opponentStrategy,
      opponentStrategyLabel: rawResponse.opponentStrategy,
      opponentFormation: rawResponse.opponentFormation,
      options: rawResponse.options,
      canPlay: !rawResponse.isFinished,
      messageItems: rawResponse.messageItems.map(msg => ({
        type: msg.type,
        text: msg.text,
        minute: msg.minute,
        turn: msg.turn,
        teamId: msg.teamId,
        teamName: msg.teamName,
        playerName: msg.playerName,
        bubbleRole: msg.teamId === teamId ? 'user' : 'system',
        icon: this.getIconForMessageType(msg.type),
      })),
      strategyCatalog: strategies.map(s => ({
        strategy: s.code || s.strategy || '', 
        strategyLabel: s.label || s.code || '',
        description: s.description,
      })),
      formationCatalog: formations.map(f => ({
        formation: f.code || f.formation || '',
        description: f.description,
      })),
      onFieldSummary: [],
    };
  }

  private getZoneLabel(zone: string): string {
    const labels: Record<string, string> = {
      'MIDFIELD': 'Mediocampo',
      'ATTACK': 'Ataque',
      'DEFENSE': 'Defensa',
      'AREA': 'Área',
    };
    return labels[zone] || zone;
  }

  private getFlagEmoji(teamId: string): string {
    const flags: Record<string, string> = {
      ecu: '🇪🇨', arg: '🇦🇷', bra: '🇧🇷', can: '🇨🇦', fra: '🇫🇷',
      col: '🇨🇴', tun: '🇹🇳', eng: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    };
    return flags[teamId] || '🏳️';
  }

  private getIconForMessageType(type: string): string {
    const icons: Record<string, string> = {
      'PLAYER_ACTION': '🎮',
      'CONTEXT': '📢',
      'RESULT': '⚽',
      'RESTART': '🔄',
      'OPPONENT_REACTION': '🤔',
      'INJURY': '🩺',
      'SUBSTITUTION': '🔄',
      'INFO': 'ℹ️',
    };
    return icons[type] || '⚽';
  }
}