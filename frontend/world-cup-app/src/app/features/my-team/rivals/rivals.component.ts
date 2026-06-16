import { Component, OnInit } from '@angular/core';
import { RivalItem } from './model/rivals-api.interface';
import { RivalsService } from './service/rivals.service';

@Component({
  selector: 'app-rivals-page',
  standalone: false,
  templateUrl: './rivals.component.html',
  styleUrls: ['./rivals.component.css'],
})

export class RivalsPageComponent implements OnInit {

  public rivals: RivalItem[] = []
  public totalRivals = 0
  public loading = false
  public errorMessage = ""

  constructor(private readonly rivalsService : RivalsService) {}

  ngOnInit(): void {
    
    this.loadRivals()
  }

  private loadRivals(): void {

    this.loading = true
    this.errorMessage = ""

    this.rivalsService.getRivals().subscribe({

      next: (response) => {

        this.rivals = response.rivals
        this.totalRivals = response.totalRivals
        this.loading = false
      },

      error: () => {

        this.rivals = []
        this.totalRivals = 0
        this.errorMessage = "No se pudieron cargar los rivales históricos"
        this.loading = false
      }
    }
    )
  }
}
