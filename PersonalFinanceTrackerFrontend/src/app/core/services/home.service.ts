import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HomeResponse } from '../models/home-data.model';

@Injectable({
  providedIn: 'root'
})
export class HomeService {
  private apiUrl = 'http://localhost:4200/api/home';

  constructor(private http: HttpClient) {}

  getHomeData(): Observable<HomeResponse> {
    return this.http.get<HomeResponse>(this.apiUrl);
  }
}