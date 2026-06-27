import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatbotService } from '../../core/services/chatbot.service';

interface ChatMessage {
  text: string;
  sender: 'user' | 'bot';
  time: string;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent {
  isOpen = false;
  userInput = '';
  isTyping = false;

  quickReplies: string[] = [
    'What is Personal Finance Tracker?',
    'How to add income?',
    'How to add expense?',
    'How to set budget?',
    'Show analytics',
    'How expense alert works?',
    'How to download PDF report?',
    'How AI insights work?',
    'How to save money?'
  ];

  messages: ChatMessage[] = [
    {
      text: 'Hello! I am your FinTrack Assistant. Ask me about income, expenses, budget, analytics, reports, alerts, AI insights, or savings tips.',
      sender: 'bot',
      time: this.getCurrentTime()
    }
  ];

  constructor(private chatbotService: ChatbotService) {}

  toggleChat(): void {
    this.isOpen = !this.isOpen;
  }

  closeChat(): void {
    this.isOpen = false;
  }

  sendMessage(): void {
    const message = this.userInput.trim();

    if (!message || this.isTyping) {
      return;
    }

    this.messages.push({
      text: message,
      sender: 'user',
      time: this.getCurrentTime()
    });

    this.userInput = '';
    this.isTyping = true;

    this.chatbotService.askBot(message).subscribe({
      next: (response) => {
        this.messages.push({
          text: response.botReply,
          sender: 'bot',
          time: this.getCurrentTime()
        });

        this.isTyping = false;
      },
      error: () => {
        this.messages.push({
          text: 'Sorry, chatbot service is currently unavailable. Please check your backend API.',
          sender: 'bot',
          time: this.getCurrentTime()
        });

        this.isTyping = false;
      }
    });
  }

  sendQuickReply(reply: string): void {
    if (this.isTyping) {
      return;
    }

    this.userInput = reply;
    this.sendMessage();
  }

  getCurrentTime(): string {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}