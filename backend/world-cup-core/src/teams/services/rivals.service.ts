import { Injectable } from '@nestjs/common';
import { AdminService } from 'src/admin/admin.service';
import { AbstractBaseService } from 'src/basic/abstract-base.service';
import { WorldCupFeatureApiService } from 'src/basic/world-cup-feature-api.service';

@Injectable()
export class RivalsService extends AbstractBaseService{

  constructor( 
    private readonly worldFeatureApiService: WorldCupFeatureApiService,
    adminService: AdminService){

    super(adminService);
  }

  public async getRivals(): Promise<unknown> {

    const teamId = this.getCurrentTeamId()

    return this.worldFeatureApiService.getTeamRivals(teamId)
}
}