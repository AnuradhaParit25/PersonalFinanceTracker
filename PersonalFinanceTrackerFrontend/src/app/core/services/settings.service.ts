import { Injectable } from '@angular/core';

export interface AppSettings {
  darkMode: boolean;
  emailAlerts: boolean;
  budgetWarnings: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private readonly STORAGE_KEY = 'expense-tracker-settings';

  getSettings(): AppSettings {
    const storedSettings = localStorage.getItem(this.STORAGE_KEY);

    if (storedSettings) {
      return JSON.parse(storedSettings);
    }

    return {
      darkMode: false,
      emailAlerts: true,
      budgetWarnings: true
    };
  }

  saveSettings(settings: AppSettings): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings));
  }
}