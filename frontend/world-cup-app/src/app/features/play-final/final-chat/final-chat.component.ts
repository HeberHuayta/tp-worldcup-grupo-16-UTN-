// final-chat.component.ts
import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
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
  showAbandonModal: boolean = false;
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
  onAbandonMatch(): void {
    this.showAbandonModal = true;
  }
  confirmAbandon(): void {
    this.showAbandonModal = false;
    const quitOption = this.viewModel.data?.options.find(opt => opt.action === 'QUIT_MATCH');
    if (quitOption) {
      this.onPlayTurn(quitOption.index);
    }
  }
  cancelAbandon(): void {
    this.showAbandonModal = false;
  }
  userInput: string = '';
  private subscription: Subscription = new Subscription();
  private shouldScrollToBottom = false;

  constructor(
    public finalChatService: FinalChatService,
    private cdr: ChangeDetectorRef
  ) {}
  ngOnInit(): void {
    this.subscription = this.finalChatService.getViewModel().subscribe(vm => {
      this.viewModel = vm;
      this.shouldScrollToBottom = true;
      this.cdr.detectChanges(); //Detecta cambio y lo actualiza en tiempo real de estrategia o posiciones
      if (vm.data) {
        console.log('📊 Data recibida en componente:', {
          matchId: vm.data.matchId,
          teamStrategy: vm.data.teamStrategy,
          teamFormation: vm.data.teamFormation,
          strategyCatalog: vm.data.strategyCatalog?.map(s => s.strategy),
          formationCatalog: vm.data.formationCatalog?.map(f => f.formation),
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
    
    // 🔥 Palabras clave para abandonar
    const abandonKeywords = [
        'salir', 'abandonar', 'rendirse', 'retirarse', 'irse',
        'quit', 'abandon', 'leave', 'exit', 'salir partido',
        'salir del partido', 'abandonar partido', 'rendir partido',
        'end game', 'surrender', 'give up', 'end match'
    ];    
    // Verificar si el texto contiene alguna palabra clave de abandono
    const isAbandonIntent = abandonKeywords.some(keyword => 
      text.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (isAbandonIntent) {
      console.log('🚪 Intento de abandono detectado:', text);
      this.onAbandonMatch();
      this.userInput = '';
      return;
    }
    
    const options = this.viewModel.data?.options;
    if (!options || options.length === 0) {
      console.log('⚠️ No hay opciones disponibles');
      return;
    }
    
    const matchedOption = options.find(
      opt => opt.label.toLowerCase() === text.toLowerCase()
    );
    
    if (matchedOption) {
      console.log('✅ Coincidencia encontrada:', matchedOption);
      this.finalChatService.playTurn(matchedOption.index);
    } else {
      console.log('❌ No se encontró coincidencia para:', text);
      this.viewModel.actionErrorMessage = `"${text}" no es una acción válida. Usa: ${options.map(o => o.label.toLowerCase()).join(', ')}`;
      setTimeout(() => {
        if (this.viewModel.actionErrorMessage) {
          this.viewModel.actionErrorMessage = '';
        }
      }, 3000);
    }
    this.userInput = '';
  }

  onSelectStrategy(strategy: string): void {
    if (strategy && this.viewModel.data) {
      console.log('📋 Cambiando estrategia a:', strategy);
      
      const oldStrategy = this.viewModel.data.teamStrategy;
      const strategyLabel = this.viewModel.data.strategyCatalog?.find(s => s.strategy === strategy)?.strategyLabel || strategy;
      const oldStrategyLabel = this.viewModel.data.strategyCatalog?.find(s => s.strategy === oldStrategy)?.strategyLabel || oldStrategy;
      
      this.showTemporaryMessage(`⚡ Cambiaste la estrategia de "${oldStrategyLabel}" a "${strategyLabel}"`);
      this.finalChatService.selectStrategy(strategy);
    }
  }

  // Formación - recibe string directamente
  onSelectFormation(formation: string): void {
    if (formation && this.viewModel.data) {
      console.log('📋 Cambiando formación a:', formation);
      
      const oldFormation = this.viewModel.data.teamFormation;
      
      this.showTemporaryMessage(`🔄 Cambiaste la formación de "${oldFormation}" a "${formation}"`);
      this.finalChatService.selectFormation(formation);
    }
  }

  // Método para mostrar mensaje temporal (como si fuera del sistema)
  private showTemporaryMessage(text: string): void {
    const tempMessage = {
      type: 'INFO',
      text: text,
      minute: this.viewModel.data?.minute || 0,
      turn: this.viewModel.data?.turn || 0,
      teamId: null,
      teamName: null,
      playerName: null,
      bubbleRole: 'system',
      icon: '⚙️'
    };
    
    // Agregar mensaje temporal al chat (solo visual, no persiste)
    const currentMessages = [...(this.viewModel.data?.messageItems || [])];
    const updatedData = {
      ...this.viewModel.data,
      messageItems: [...currentMessages, tempMessage]
    };
    
    this.viewModel = { ...this.viewModel, data: updatedData as any };
    this.shouldScrollToBottom = true;
    
    // Opcional: eliminar el mensaje después de 3 segundos
    setTimeout(() => {
      if (this.viewModel.data) {
        const filteredMessages = this.viewModel.data.messageItems.filter(m => m !== tempMessage);
        this.viewModel = {
          ...this.viewModel,
          data: { ...this.viewModel.data, messageItems: filteredMessages }
        };
      }
    }, 3000);
  }
}