import { Component, OnInit } from '@angular/core';
import { TeamStateService } from './service/team-state.service';

@Component({
  selector: 'app-team-state-page',
  standalone: false,
  templateUrl: './team-state.component.html',
  styleUrls: ['./team-state.component.css']
})
export class TeamStatePageComponent implements OnInit {
  teamData: any; //guardar datos que lleguen del backEnd
  errorMessage: string | null = null; 

  constructor(private teamStateService: TeamStateService) {}

  ngOnInit(): void {
    this.teamStateService.getTeamState().subscribe({
      next: (data) => {
        this.teamData = data;
        this.errorMessage = null; 
      },
      error: (err) => {
        console.error('Error al traer los datos:', err);
        this.errorMessage = 'Ups, no pudimos cargar el estado del equipo. ¿Está encendido el simulador?'; 
      }
    });
  }
}
  