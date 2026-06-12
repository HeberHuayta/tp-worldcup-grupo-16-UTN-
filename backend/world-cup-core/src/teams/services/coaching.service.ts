import {HttpStatus, Injectable } from '@nestjs/common';
import {AdminService } from '../../admin/admin.service';
import {AbstractBaseService } from '../../basic/abstract-base.service';
import {ApiErrorMappingRule, ApiErrorStatusMap, ErrorUtils } from '../../basic/error/error.utils';
import {WorldCupCoreErrorCode } from '../../basic/model/world-cup-core-error-code.enum';
import {WorldCupFeatureApiService } from '../../basic/world-cup-feature-api.service';
import {TeamApiItem } from './model/coaching-service.interface';
import {CoachingModel } from './model/coaching-service.model';

const COACHING_API_ERROR_STATUS_MAP: ApiErrorStatusMap = {
  [HttpStatus.NOT_FOUND]: {
    messageCode: WorldCupCoreErrorCode.WC_SQUAD_UNAVAILABLE,
    message: 'No se encontraron datos del cuerpo técnico para el equipo seleccionado.',
  },
};

const COACHING_API_ERROR_FALLBACK: ApiErrorMappingRule = {
  messageCode: WorldCupCoreErrorCode.WC_SQUAD_UNAVAILABLE,
  message: 'No se pudieron cargar los datos del cuerpo técnico desde la API.',
  statusCode: HttpStatus.BAD_GATEWAY,
};

@Injectable()
export class CoachingService extends AbstractBaseService {
  constructor(
    private readonly worldCupFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService,
  ) {
    super(adminService);
  }

  public async getCoaching(lang?: string): Promise<CoachingModel> {
    try {
      const teamId = this.getCurrentTeamId();
      const teamsResponse = await this.worldCupFeatureApiService.listTeams(teamId);
      const team = teamsResponse?.[0] as TeamApiItem;

      return new CoachingModel({
        coach: team?.coach ?? '',
        captain: team?.captain ?? '',
        strategy: team?.strategy ?? '',
        formation: team?.formation ?? '',
        rating: team?.rating ?? 0,
      });
    } catch (error) {
      ErrorUtils.mapWorldCupApiError(error, COACHING_API_ERROR_STATUS_MAP, COACHING_API_ERROR_FALLBACK);
    }
  }
}