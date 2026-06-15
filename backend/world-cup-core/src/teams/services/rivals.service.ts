import { Injectable } from '@nestjs/common';
import { AdminService } from 'src/admin/admin.service';
import { AbstractBaseService } from 'src/basic/abstract-base.service';
import { WorldCupFeatureApiService } from 'src/basic/world-cup-feature-api.service';
import type {
  RivalItem,
  RivalsApiResponse,
  TeamRivalApiItem,
} from './model/rivals-service.interface';

@Injectable()
export class RivalsService extends AbstractBaseService {

  constructor( 
    private readonly worldFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService){

    super(adminService);
  }

  public async getRivals(): Promise<RivalsApiResponse> {

    const teamId = this.getCurrentTeamId()

    const rivals = await this.worldFeatureApiService.getTeamRivals(teamId);

    const rivalCards = await Promise.all(

      rivals.map((rival) => this.buildRivalCard(rival))
    )

    return {
      teamId,
      totalRivals: rivalCards.length,
      rivals: rivalCards
    }
  }



  private async buildRivalCard(rival: TeamRivalApiItem): Promise<RivalItem> {

    const [team, coach] = await Promise.all([

      this.worldFeatureApiService.getTeamById(rival.id),
      this.worldFeatureApiService.getTeamCoach(rival.id)
    ]
    )

    const strategy = team?.strategy ?? ""

    return {
      id: rival.id,
      name: team?.name ?? rival.name,
      shortCode: rival.id.toUpperCase(),
      flag: "",
      confederation: team?.footballAssociation ?? "Sin confederacion",
      overallRating: team?.rating ?? 0,
      coachName: coach?.name ?? team?.coach ?? "Sin entrenador",
      captainName: team?.captain ?? "Sin capitan",
      strategy: strategy || "Sin estrategia",
      strategyLabel: this.getStrategyLabel(strategy),
      formation: team?.formation ?? "Sin formacion"
    }
  }



  private getStrategyLabel(strategy: string): string {

    const strategyLabels: Record<string, string> = {

      AGGRESSIVE: "Agresiva",
      BALANCED: "Equilibrada",
      COUNTER_ATTACK: "Contraataque",
      DEFENSIVE: "Defensiva",
      POSSESSION: "Posesión",
    }

    return strategyLabels[strategy] ?? this.formatCode(strategy)
  }

  private formatCode(code: string): string {

    if (!code) {
      return "Sin estrategia"
    }

    return code

      .toLowerCase()
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}