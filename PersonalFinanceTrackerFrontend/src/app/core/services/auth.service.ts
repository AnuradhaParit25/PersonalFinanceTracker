import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5193/api/auth';

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, {
      email,
      password
    });
  }

  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(email: string, token: string, newPassword: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/reset-password`, {
      email,
      token,
      newPassword
    });
  }

  saveToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getCurrentUser(): any {
    const token = this.getToken();

    if (!token) return null;

    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }

  getUserName(): string {
    const user = this.getCurrentUser();
    if (!user) return 'User';

    return String(
      user.name ||
      user.unique_name ||
      user.fullName ||
      user.FullName ||
      user['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
      'User'
    );
  }

  getUserEmail(): string {
    const user = this.getCurrentUser();
    if (!user) return 'No email';

    return String(
      user.email ||
      user.Email ||
      user['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ||
      'No email'
    );
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
  }
}