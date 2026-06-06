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

  constructor(private readonly rivalsService : RivalsService) {}

  ngOnInit(): void {
    
    this.rivalsService.getRivals().subscribe((rivals) => {
      console.log('Rivales recibidos:', rivals)

      this.rivals = rivals
    })
  }
}
