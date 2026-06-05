import { Component, OnInit } from '@angular/core';
import { CoachingService } from './service/coaching.service';

@Component({
  selector: 'app-coaching-page',
  standalone: false,
  templateUrl: './coaching.component.html',
  styleUrls: ['./coaching.component.css'],
})
export class CoachingPageComponent implements OnInit {
  constructor(private readonly coachingService: CoachingService) { }

  get vm() {
    return this.coachingService.getViewModel();
  }

  ngOnInit(): void {
    this.coachingService.initialize();
  }
}