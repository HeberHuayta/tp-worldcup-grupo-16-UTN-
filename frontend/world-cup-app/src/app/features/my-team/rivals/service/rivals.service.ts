import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { BaseApiService } from 'src/app/core/services/base-api.service';
import { RivalItem, RivalsApiResponse } from '../model/rivals-api.interface';
import { UiVisualsService } from 'src/app/core/services/ui-visuals.service';

@Injectable({ providedIn: 'root' })
export class RivalsService extends BaseApiService {

  private readonly uiVisualsService = inject(UiVisualsService)

  getRivals(): Observable<RivalsApiResponse> {

    return this.get<RivalsApiResponse>('/my-team/rivals').pipe(
      map((response) => response.data),
      map((payload) => ({
        ...payload,
        rivals: payload.rivals.map((rival) => ({
          ...rival,

          flag: this.uiVisualsService.getTeamFlag(rival.id),
        }
        )),
      }
      ))
    )
  }
}
