import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RivalsService } from '../services/rivals.service';


@ApiTags('my-team')
@Controller('my-team')
export class RivalsController {

  constructor(private readonly rivalsService: RivalsService) {}

  @Get("rivals")
  @ApiOperation({summary: "Get historical rivals"})
  public getRivals() {

    return this.rivalsService.getRivals()
  }
}
