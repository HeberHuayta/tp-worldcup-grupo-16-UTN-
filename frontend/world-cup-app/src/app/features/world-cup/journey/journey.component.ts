import { Component, OnInit } from '@angular/core';
import { JourneyService } from './service/journey.service';
import { JourneyApiResponse } from './model/journey-api.interface';

@Component({
  selector: 'app-journey-page',
  templateUrl: './journey.component.html',
  styleUrls: ['./journey.component.css']
})
export class JourneyPageComponent implements OnInit {
  journeyData?: JourneyApiResponse;
  isError = false;

  constructor(private journeyService: JourneyService) {}

  ngOnInit(): void{
    this.journeyService.getJourney('es').subscribe({
      next: (data: JourneyApiResponse) => {
        this.journeyData = data;
      },
      error: () => { this.isError = true; }
    });
  }
}

