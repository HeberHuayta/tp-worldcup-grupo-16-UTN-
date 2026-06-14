import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { AdminService } from '../../admin/admin.service';
import { AbstractBaseService } from '../../basic/abstract-base.service';
import { WorldCupApiService } from '../../basic/world-cup-api.service';
import { WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import { ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import { CurrentWorldCupApiResponse } from './model/simulation-service.interface';
import {
  WorldCupMatch,
  MatchesMappedResponse,
  MatchPlayerMinuteDetail,
  MatchCardDetail,
  MatchSubstitutionDetail,
} from './model/matches-service.interface';

const MATCHES_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_SIMULATION_UNAVAILABLE,
    message: 'World Cup simulation is not available yet. Run simulation first.',
    statusCode: HttpStatus.CONFLICT,
  },
  [HttpStatus.CONFLICT]: {
    messageCode: WorldCupCoreErrorCode.WC_SIMULATION_UNAVAILABLE,
    message: 'World Cup simulation is not available yet. Run simulation first.',
    statusCode: HttpStatus.CONFLICT,
  },
};

const MATCHES_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_SIMULATION_FETCH_FAILED,
  message: 'Unable to load matches data from World Cup API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

@Injectable()
export class MatchesService extends AbstractBaseService {
  constructor(
    adminService: AdminService,
    worldCupApiService: WorldCupApiService,
  ) {
    super(adminService, worldCupApiService);
  }

  public async getMatches(
    stage?: string,
    lang?: string,
  ): Promise<MatchesMappedResponse> {
    const resolvedLang = this.resolveLang(lang);
    const teamId = this.getCurrentTeamId();

    try {
      // Fetch current world cup status
      const worldCup = await this.getEndpointData<CurrentWorldCupApiResponse>(
        '/world-cup/current',
        {
          lang: resolvedLang,
        },
      );

      if (!worldCup || !worldCup.worldCupId) {
        throw new HttpException(
          {
            messageCode: WorldCupCoreErrorCode.WC_SIMULATION_UNAVAILABLE,
            message: 'World Cup simulation is not available yet. Run simulation first.',
          },
          HttpStatus.CONFLICT,
        );
      }

      // Fetch all matches for the current world cup
      const allMatches = await this.getEndpointData<WorldCupMatch[]>(
        '/world-cup/current/matches',
        {
          lang: resolvedLang,
        },
      );

      if (!allMatches || !Array.isArray(allMatches)) {
        return {
          teamId,
          lang: resolvedLang,
          worldCupId: worldCup.worldCupId,
          selectedStage: stage || 'ALL',
          availableStages: [],
          totalMatches: 0,
          playedMatches: 0,
          pendingMatches: 0,
          matches: [],
        };
      }

      const totalMatches = allMatches.length;
      const playedMatches = allMatches.filter((m) => !m.isPending).length;
      const pendingMatches = allMatches.filter((m) => m.isPending).length;

      // Group and count matches per stage
      const stageCounts: Record<string, number> = {};
      allMatches.forEach((m) => {
        stageCounts[m.stage] = (stageCounts[m.stage] || 0) + 1;
      });

      const stagesOrder = [
        'ALL',
        'GROUP_STAGE',
        'ROUND_OF_32',
        'ROUND_OF_16',
        'QUARTER_FINALS',
        'SEMI_FINALS',
        'THIRD_PLACE',
        'FINAL',
      ];

      const availableStages = stagesOrder
        .map((stageCode) => {
          const count = stageCode === 'ALL' ? totalMatches : (stageCounts[stageCode] || 0);
          const label = this.localizeStage(stageCode, resolvedLang);
          return { stage: stageCode, label, count };
        })
        .filter((item) => item.count > 0 || item.stage === 'ALL');

      // Filter matches by stage if selected and not 'ALL'
      const selectedStage = stage || 'ALL';
      const filteredMatches =
        selectedStage !== 'ALL'
          ? allMatches.filter((m) => m.stage === selectedStage)
          : allMatches;

      // Map match items
      const matchesMapped = filteredMatches.map((m) => {
        const scoreLabel = m.isPending
          ? 'vs'
          : `${m.homeGoals ?? 0} - ${m.awayGoals ?? 0}`;

        const penaltyLabel =
          m.homePenaltyGoals !== null && m.awayPenaltyGoals !== null
            ? `(${m.homePenaltyGoals} - ${m.awayPenaltyGoals})`
            : null;

        const formatGoals = (teamName: string, goals: MatchPlayerMinuteDetail[]) => {
          if (!goals || goals.length === 0) return '';
          return `${teamName}: ` + goals.map((g) => `${g.playerName || 'Player'} (${g.minute}')`).join(', ');
        };

        const formatCards = (teamName: string, cards: MatchCardDetail[]) => {
          if (!cards || cards.length === 0) return '';
          return `${teamName}: ` + cards.map((c) => `${c.playerName || 'Player'} (${c.cardType === 'RED' ? '🟥' : '🟨'} ${c.minute}')`).join(', ');
        };

        const formatSubstitutions = (teamName: string, subs: MatchSubstitutionDetail[]) => {
          if (!subs || subs.length === 0) return '';
          return `${teamName}: ` + subs.map((s) => `${s.playerInName} 🔄 ${s.playerOutName} (${s.minute}')`).join(', ');
        };

        const formatInjuries = (teamName: string, injuries: MatchPlayerMinuteDetail[]) => {
          if (!injuries || injuries.length === 0) return '';
          return `${teamName}: ` + injuries.map((i) => `${i.playerName} 🚑 (${i.minute}')`).join(', ');
        };

        const homeGoalsStr = formatGoals(m.homeTeamName, m.homeTeamGoalsDetails || m.homeGoalsDetails || []);
        const awayGoalsStr = formatGoals(m.awayTeamName, m.awayTeamGoalsDetails || m.awayGoalsDetails || []);
        const goalsSummary = [homeGoalsStr, awayGoalsStr].filter(Boolean).join(' | ') || null;

        const homeCardsStr = formatCards(m.homeTeamName, m.homeTeamCardsDetails || m.homeCardsDetails || []);
        const awayCardsStr = formatCards(m.awayTeamName, m.awayTeamCardsDetails || m.awayCardsDetails || []);
        const cardsSummary = [homeCardsStr, awayCardsStr].filter(Boolean).join(' | ') || null;

        const homeSubsStr = formatSubstitutions(m.homeTeamName, m.homeTeamSubstitutionsDetails || m.homeSubstitutionsDetails || []);
        const awaySubsStr = formatSubstitutions(m.awayTeamName, m.awayTeamSubstitutionsDetails || m.awaySubstitutionsDetails || []);
        const substitutionsSummary = [homeSubsStr, awaySubsStr].filter(Boolean).join(' | ') || null;

        const homeInjuriesStr = formatInjuries(m.homeTeamName, m.homeTeamInjuriesDetails || m.homeInjuriesDetails || []);
        const awayInjuriesStr = formatInjuries(m.awayTeamName, m.awayTeamInjuriesDetails || m.awayInjuriesDetails || []);
        const injuriesSummary = [homeInjuriesStr, awayInjuriesStr].filter(Boolean).join(' | ') || null;

        return {
          stage: m.stage,
          stageLabel: this.localizeStage(m.stage, resolvedLang),
          groupName: m.groupName,
          matchCode: m.matchCode,
          homeTeamId: m.homeTeamId,
          homeTeamName: m.homeTeamName,
          homeFlag: '',
          awayTeamId: m.awayTeamId,
          awayTeamName: m.awayTeamName,
          awayFlag: '',
          scoreLabel,
          penaltyLabel,
          resolution: m.resolution || 'REGULAR_TIME',
          resolutionLabel: this.localizeResolution(m.resolution, resolvedLang),
          isPending: Boolean(m.isPending),
          winnerTeamId: m.winnerTeamId || null,
          winnerTeamName: m.winnerTeamName || null,
          winnerFlag: null,
          playerOfMatchName: m.playerOfMatch?.name || null,
          playerOfMatchTeamId: m.playerOfMatch?.teamId || null,
          playerOfMatchFlag: null,
          goalsSummary,
          cardsSummary,
          substitutionsSummary,
          injuriesSummary,
        };
      });

      return {
        teamId,
        lang: resolvedLang,
        worldCupId: worldCup.worldCupId,
        selectedStage,
        availableStages,
        totalMatches,
        playedMatches,
        pendingMatches,
        matches: matchesMapped,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      ErrorUtils.mapWorldCupApiError(
        error,
        MATCHES_API_ERROR_STATUS_MAP,
        MATCHES_API_ERROR_FALLBACK,
      );
    }
  }

  private localizeStage(stage: string, lang: string): string {
    const isEs = lang === 'es';
    switch (stage) {
      case 'ALL':
        return isEs ? 'Todos' : 'All';
      case 'GROUP_STAGE':
        return isEs ? 'Fase de Grupos' : 'Group Stage';
      case 'ROUND_OF_32':
        return isEs ? 'Dieciseisavos' : 'Round of 32';
      case 'ROUND_OF_16':
        return isEs ? 'Octavos de Final' : 'Round of 16';
      case 'QUARTER_FINALS':
        return isEs ? 'Cuartos de Final' : 'Quarter-finals';
      case 'SEMI_FINALS':
        return isEs ? 'Semifinales' : 'Semi-finals';
      case 'THIRD_PLACE':
        return isEs ? 'Tercer Puesto' : 'Third Place';
      case 'FINAL':
        return isEs ? 'Final' : 'Final';
      default:
        return stage;
    }
  }

  private localizeResolution(res: string, lang: string): string {
    const isEs = lang === 'es';
    switch (res) {
      case 'REGULAR_TIME':
        return isEs ? 'Tiempo Regular' : 'Regular Time';
      case 'EXTRA_TIME':
        return isEs ? 'Tiempo Suplementario' : 'Extra Time';
      case 'PENALTY_SHOOTOUT':
        return isEs ? 'Definición por Penales' : 'Penalty Shootout';
      case 'FORFEIT':
        return isEs ? 'Abandono' : 'Forfeit';
      default:
        return res || (isEs ? 'Tiempo Regular' : 'Regular Time');
    }
  }
}
