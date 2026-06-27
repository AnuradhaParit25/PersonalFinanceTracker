import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { AnalyticsResponse } from '../models/analytics.model';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private apiUrl = 'http://localhost:5193/api/analytics';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getAnalytics(month?: number | null, year?: number | null): Observable<AnalyticsResponse> {
    const token = this.authService.getToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    let params = new HttpParams();

    if (month) {
      params = params.set('month', month.toString());
    }

    if (year) {
      params = params.set('year', year.toString());
    }

    return this.http.get<AnalyticsResponse>(this.apiUrl, {
      headers,
      params
    });
  }
}