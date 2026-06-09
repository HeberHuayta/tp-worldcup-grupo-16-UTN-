import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { BaseApiService } from 'src/app/core/services/base-api.service';
import { RivalItem } from '../model/rivals-api.interface';

@Injectable({ providedIn: 'root' })
export class RivalsService extends BaseApiService {

    getRivals(): Observable<RivalItem[]> {

    return this.get<RivalItem[]>('/my-team/rivals').pipe(
      map((response) => { console.log(response)
        
      return response.data})

    )
  }
}
