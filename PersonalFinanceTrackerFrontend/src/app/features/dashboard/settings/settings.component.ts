import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SettingsService, AppSettings } from '../../../core/services/settings.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent implements OnInit {
  settings: AppSettings = {
    darkMode: false,
    emailAlerts: true,
    budgetWarnings: true
  };

  isSaving = false;
  saveMessage = '';

  constructor(private settingsService: SettingsService) {}

  ngOnInit(): void {
    this.loadSettings();
    this.applyTheme();
  }

  loadSettings(): void {
    this.settings = this.settingsService.getSettings();
  }

  onDarkModeChange(): void {
    this.applyTheme();
  }

  applyTheme(): void {
    document.body.classList.toggle('dark-theme', this.settings.darkMode);
  }

  save(): void {
    this.isSaving = true;
    this.saveMessage = '';

    this.settingsService.saveSettings(this.settings);
    this.applyTheme();

    setTimeout(() => {
      this.isSaving = false;
      this.saveMessage = 'Settings saved successfully';
    }, 500);
  }
}