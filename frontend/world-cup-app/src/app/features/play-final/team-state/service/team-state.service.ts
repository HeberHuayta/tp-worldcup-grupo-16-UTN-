import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'; 
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })

export class TeamStateService {
    private backendUrl = 'http://localhost:4101/worldCupCore/match/team-state'; //Apunto al puerto 4101
    
    constructor (private http:HttpClient){} //HttpClient para poder hacer las peticiones

    //Funcion para obtener los datos
    getTeamState():Observable<any>{
        return this.http.get<any>(this.backendUrl);
    }
}
