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
  noData = false;
  isLoading = false;

  constructor(private journeyService: JourneyService) {}

  ngOnInit(): void{
    this.isLoading = true;
    this.journeyService.getJourney('es').subscribe({
      next: (data: JourneyApiResponse) => {
        this.journeyData = data;
        this.isError = false;
        this.noData = false;
        this.isLoading = false;
      },
      error: (err) => {
        if (err?.messageCode === 'WC_JOURNEY_UNAVAILABLE') {
          this.noData = true;
          this.isError = false;
        } else {
          this.isError = true;
          this.isLoading = false;
        }
      }
    });
  }
}
