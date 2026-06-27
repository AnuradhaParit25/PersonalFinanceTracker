import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {

  fullName = '';
  email = '';
  password = '';

  errors = {
    fullName: '',
    email: '',
    password: ''
  };

  constructor(private http: HttpClient, private router: Router) {}

  validate(): boolean {
    let isValid = true;

    this.errors = { fullName: '', email: '', password: '' };

    // Full Name
    if (!this.fullName.trim()) {
      this.errors.fullName = 'Full name is required';
      isValid = false;
    }

    // Email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.email.trim()) {
      this.errors.email = 'Email is required';
      isValid = false;
    } else if (!emailPattern.test(this.email)) {
      this.errors.email = 'Enter valid email';
      isValid = false;
    }

    // Password
    if (!this.password) {
      this.errors.password = 'Password is required';
      isValid = false;
    } else if (this.password.length < 6) {
      this.errors.password = 'Minimum 6 characters required';
      isValid = false;
    }

    return isValid;
  }

  register() {

    if (!this.validate()) return;

    const data = {
      fullName: this.fullName,
      email: this.email,
      password: this.password
    };

    this.http.post('http://localhost:5193/api/auth/register', data)
      .subscribe({
        next: () => {
          alert("Registration Successful!");
          this.router.navigate(['/login']);
        },
        error: (err) => {
          alert(err.error?.message || "Registration failed");
        }
      });
  }
}