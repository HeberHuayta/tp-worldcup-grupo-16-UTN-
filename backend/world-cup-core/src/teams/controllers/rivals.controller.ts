import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RivalsService } from '../services/rivals.service';
import type{ RivalsApiResponse } from '../services/model/rivals-service.interface';
import { AbstractController } from 'src/basic/abstract.controller';


@ApiTags('my-team')
@Controller('my-team')
export class RivalsController extends AbstractController{

  constructor(private readonly rivalsService: RivalsService) {
    super()
  }

  @Get("rivals")
  @ApiOperation({summary: "Get historical rivals"})
  public async getRivals() {

    const rivals: RivalsApiResponse = await this.rivalsService.getRivals()

    return this.createOkResponse(rivals)
  }
}
