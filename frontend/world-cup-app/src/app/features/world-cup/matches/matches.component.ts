import { Component, OnInit } from '@angular/core';
import { MatchesService } from './service/matches.service';
import { MatchesViewModel } from './model/matches-view-model.interface';
import { MatchStageCode } from './model/matches-api.interface';

@Component({
  selector: 'app-matches-page',
  standalone: false,
  templateUrl: './matches.component.html',
  styleUrls: ['./matches.component.css'],
})
export class MatchesPageComponent implements OnInit {
  constructor(private readonly pageService: MatchesService) {}

  get pageState(): MatchesViewModel {
    return this.pageService.getViewModel();
  }

  ngOnInit(): void {
    this.pageService.initialize();
  }

  onSelectStage(stage: MatchStageCode): void {
    this.pageService.selectStage(stage);
  }
}
