// final-chat.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { FinalChatService } from './service/final-chat.service';
import { FinalChatViewModel } from './model/final-chat-view-model.interface';

@Component({
  selector: 'app-final-chat-page',
  templateUrl: './final-chat.component.html',
  styleUrls: ['./final-chat.component.css'],
})
export class FinalChatPageComponent implements OnInit, OnDestroy {
  viewModel: FinalChatViewModel = {
    lang: 'es',
    loading: false,
    starting: false,
    sending: false,
    errorMessage: '',
    actionErrorMessage: '',
    showNoFinalState: false,
    data: null,
    teamsPreview: null,
  };
  private subscription: Subscription = new Subscription();

  constructor(public finalChatService: FinalChatService) {}

  ngOnInit(): void {
    this.subscription = this.finalChatService.getViewModel().subscribe(vm => {
      this.viewModel = vm;
    });
    this.finalChatService.initialize();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  onStartFinal(): void {
    this.finalChatService.startFinal();
  }

  onPlayTurn(optionIndex: number): void {
    this.finalChatService.playTurn(optionIndex);
  }

  onSelectStrategy(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const strategy = selectElement.value;
    if (strategy) {
      this.finalChatService.selectStrategy(strategy);
    }
  }

  onSelectFormation(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const formation = selectElement.value;
    if (formation) {
      this.finalChatService.selectFormation(formation);
    }
  }
}