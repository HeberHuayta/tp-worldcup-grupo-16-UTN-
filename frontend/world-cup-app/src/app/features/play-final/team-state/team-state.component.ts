import { Component, OnInit } from '@angular/core';
import { TeamStateService } from './service/team-state.service'; 

@Component({
  selector: 'app-team-state-page',
  templateUrl: './team-state.component.html',
  styleUrls: ['./team-state.component.css']
})
export class TeamStatePageComponent implements OnInit {
  public teamData: any = null;
  public errorMessage: string | null = null;
  
  // Totales sin lesiones
  public teamTotals = { yellowCards: 0, redCards: 0, goals: 0, assists: 0 };

  constructor(private teamStateService: TeamStateService) {}

  ngOnInit(): void {
    this.teamStateService.getTeamState().subscribe({
      next: (data) => {
        if (data?.playerStats?.success === false) {
          this.errorMessage = 'No se encontraron datos: ' + (data.playerStats.responseMessage?.message || 'Error desconocido');
          return;
        }

        let playersArray: any[] = [];
        if (data?.playerStats?.data && Array.isArray(data.playerStats.data)) {
          playersArray = data.playerStats.data;
        } else if (Array.isArray(data?.playerStats)) {
          playersArray = data.playerStats;
        }

        // Sumamos los totales excluyendo lesiones
        this.teamTotals = playersArray.reduce((acc: any, player: any) => {
          return {
            yellowCards: acc.yellowCards + (player?.yellowCards || 0),
            redCards: acc.redCards + (player?.redCards || 0),
            goals: acc.goals + (player?.goals || 0),
            assists: acc.assists + (player?.assists || 0)
          };
        }, { yellowCards: 0, redCards: 0, goals: 0, assists: 0 });

        this.teamData = { 
          ...(data.matchDetails || {}), 
          playersList: playersArray 
        };
        
        this.errorMessage = null;
      },
      error: (err) => {
        console.error('Error al traer los datos:', err);
        this.errorMessage = 'Ups, no pudimos conectar con el simulador.';
      }
    });
  }
}