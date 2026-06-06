import { Component, OnInit } from '@angular/core';
import { WorldCupHistoryService } from './service/world-cup-history.service';

@Component({
  selector: 'app-world-cup-history-page',
  standalone: false,
  templateUrl: './world-cup-history.component.html',
  styleUrls: ['./world-cup-history.component.css'],
})
export class WorldCupHistoryPageComponent implements OnInit {
  worldCups: any[] = [];
  loading = true;
  error = false;

  constructor(private historyService: WorldCupHistoryService) {}

  ngOnInit(): void {
    this.historyService.getHistory().subscribe({
      next: (data) => {
        this.worldCups = data;
        this.loading = false;
      },
      error: () => {
        this.error = true;
        this.loading = false;
      },
    });
  }
}