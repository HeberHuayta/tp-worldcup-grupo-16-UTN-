import { Injectable } from '@nestjs/common';
import { AdminService } from 'src/admin/admin.service';
import { AbstractBaseService } from 'src/basic/abstract-base.service';

@Injectable()
export class RivalsService extends AbstractBaseService{

  constructor(adminService: AdminService){

    super(adminService);
  }

  public getRivals(){

    const teamId = this.getCurrentTeamId()

    return teamId
}
}