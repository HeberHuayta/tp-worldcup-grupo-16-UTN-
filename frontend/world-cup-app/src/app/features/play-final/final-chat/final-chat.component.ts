// final-chat.component.ts
import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { Subscription } from 'rxjs';
import { FinalChatService } from './service/final-chat.service';
import { FinalChatViewModel } from './model/final-chat-view-model.interface';

@Component({
  selector: 'app-final-chat-page',
  templateUrl: './final-chat.component.html',
  styleUrls: ['./final-chat.component.css'],
})
export class FinalChatPageComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  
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
  viewOnlyMode: boolean = false;
  toggleViewOnlyMode(): void {
    this.viewOnlyMode = !this.viewOnlyMode;
  }
  exitViewOnlyMode(): void {
    this.viewOnlyMode = false;
  }
  onViewMatchDetails(): void {
    this.viewOnlyMode = true;
  }
  showFinalOverlay: boolean = true;

  // Método para cerrar detalles y volver al overlay
  onCloseDetails(): void {
    this.viewOnlyMode = false;
    this.showFinalOverlay = true;
  }

  // Método para jugar otra final (reemplaza onStartFinal cuando está terminado)
  onPlayAnotherFinal(): void {
    this.viewOnlyMode = false;
    this.showFinalOverlay = false;
    this.onStartFinal();
  }
  userInput: string = '';
  private subscription: Subscription = new Subscription();
  private shouldScrollToBottom = false;

  constructor(public finalChatService: FinalChatService) {}

  ngOnInit(): void {
    this.subscription = this.finalChatService.getViewModel().subscribe(vm => {
      this.viewModel = vm;
      this.shouldScrollToBottom = true;
      
      if (vm.data) {
        console.log('📊 Data recibida:', {
          matchId: vm.data.matchId,
          messagesCount: vm.data.messageItems?.length,
          canPlay: !vm.data.isFinished,
        });
      } else {
        console.log('⚠️ Data es null');
      }
    });
    this.finalChatService.initialize();
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom && this.messagesContainer) {
      this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
      this.shouldScrollToBottom = false;
    }
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  onStartFinal(): void {
    console.log('🔥 Iniciando final...');
    this.finalChatService.startFinal();
    this.userInput = '';
  }

  onPlayTurn(optionIndex: number): void {
    console.log('🎮 Jugando turno con opción:', optionIndex);
    this.finalChatService.playTurn(optionIndex);
  }

  onSendText(): void {
    const text = this.userInput.trim();
    if (!text) return;
    
    // Buscar coincidencia con las opciones disponibles
    const matchedOption = this.viewModel.data?.options.find(
      opt => opt.label.toLowerCase() === text.toLowerCase()
    );
    
    if (matchedOption) {
      console.log('✅ Coincidencia encontrada:', matchedOption);
      this.finalChatService.playTurn(matchedOption.index);
    } else {
      // Si no coincide, mostrar mensaje de error
      console.log('❌ No se encontró coincidencia para:', text);
      this.viewModel.actionErrorMessage = `"${text}" no es una acción válida. Usa: ${this.viewModel.data?.options.map(o => o.label.toLowerCase()).join(', ')}`;
      setTimeout(() => {
        if (this.viewModel.actionErrorMessage) {
          this.viewModel.actionErrorMessage = '';
        }
      }, 3000);
    }
    this.userInput = '';
  }

  onSelectStrategy(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const strategy = selectElement.value;
    if (strategy) {
      console.log('📋 Cambiando estrategia a:', strategy);
      this.finalChatService.selectStrategy(strategy);
    }
  }

  onSelectFormation(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const formation = selectElement.value;
    if (formation) {
      console.log('📋 Cambiando formación a:', formation);
      this.finalChatService.selectFormation(formation);
    }
  }
}