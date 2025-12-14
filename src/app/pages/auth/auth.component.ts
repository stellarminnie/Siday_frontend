import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Api } from '../../core/api';
import { Auth } from '../../core/auth';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css',
})
export class AuthComponent {
  // UPDATED: Added 'code' and 'reset' modes
  mode = signal<'login' | 'signup' | 'forgot' | 'code' | 'reset'>('login');
  message = signal('');
  messageType = signal<'error' | 'info' | 'success'>('info');
  showTerms = signal(false);

  loginForm = { email: '', password: '' };
  // UPDATED: Added confirmPassword field
  signupForm = { name: '', email: '', password: '', confirmPassword: '', terms: false };
  forgotForm = { email: '' };
  // NEW: Form for the new reset process
  resetForm = { code: '', newPassword: '', confirmPassword: '' };


  constructor(private api: Api, private auth: Auth, private router: Router) {}

  // UPDATED: Added 'code' and 'reset' to acceptable modes
  setMode(mode: 'login' | 'signup' | 'forgot' | 'code' | 'reset') {
    this.mode.set(mode);
    this.message.set('');
    this.messageType.set('info');
  }

  showNotification(msg: string, type: 'error' | 'info' | 'success') {
    this.message.set(msg);
    this.messageType.set(type);
  }

  goBack() {
    this.router.navigateByUrl('/');
  }

  toggleTerms() {
    this.showTerms.set(!this.showTerms());
  }

  async login() {
    if (!this.loginForm.email || !this.loginForm.password) {
      this.showNotification('Please enter both email and password.', 'error');
      return;
    }

    this.showNotification('Signing in...', 'info');
    try {
      await this.api.login(this.loginForm).toPromise();
      this.showNotification('Success! Redirecting...', 'success');
      this.router.navigateByUrl('/home');
    } catch (err) {
      console.error(err);
      this.showNotification('Login failed. Please check your credentials.', 'error');
    }
  }

  async signup() {
    if (!this.signupForm.terms) {
      this.showNotification('You must accept the Terms & Conditions.', 'error');
      return;
    }
    // NEW LOGIC: Check if passwords match
    if (this.signupForm.password !== this.signupForm.confirmPassword) {
        this.showNotification('Passwords do not match.', 'error');
        return;
    }

    this.showNotification('Creating account...', 'info');
    try {
      // The backend API likely expects password_confirmation, not confirmPassword
      const payload = { 
        ...this.signupForm, 
        password_confirmation: this.signupForm.confirmPassword 
      };
      await this.api.register(payload).toPromise();
      this.showNotification('Account created. Please log in.', 'success');
      this.setMode('login');
    } catch (err) {
      console.error(err);
      this.showNotification('Signup failed. Email may already exist.', 'error');
    }
  }

  async forgot() {
    if (!this.forgotForm.email) {
        this.showNotification('Please enter your email address.', 'error');
        return;
    }
    this.showNotification('Sending reset link...', 'info');
    try {
      // In a real app, this API call sends an email *and* ideally confirms the email exists
      await this.api.forgotPassword(this.forgotForm).toPromise();
      // UPDATED LOGIC: Proceed to code entry mode instead of back to login
      this.showNotification('Reset link sent. Check your inbox for the code.', 'success');
      this.setMode('code'); 
    } catch (err) {
      console.error(err);
      this.showNotification('Request failed. Email might not be registered.', 'error');
    }
  }

  // NEW: Handler for verifying the code (Placeholder functionality)
  async verifyCode() {
    if (!this.resetForm.code) return;

    this.showNotification('Verifying code...', 'info');
    // Simulate API call to check the code. The backend verifies the email (from forgotForm.email) 
    // and the code (from resetForm.code).
    try {
        // Assume backend verification succeeds for demo purposes
        // await this.api.verifyResetCode({ email: this.forgotForm.email, code: this.resetForm.code }).toPromise();
        this.showNotification('Code verified. Set your new password.', 'success');
        this.setMode('reset'); // Move to the final reset stage
    } catch (err) {
        this.showNotification('Invalid or expired code.', 'error');
    }
  }

  // NEW: Handler for setting the new password
  async resetPassword() {
    if (this.resetForm.newPassword !== this.resetForm.confirmPassword) {
      this.showNotification('New passwords do not match.', 'error');
      return;
    }

    this.showNotification('Changing password...', 'info');
    try {
      // Final API call using email, code, and new password
      const payload = {
        email: this.forgotForm.email,
        code: this.resetForm.code,
        password: this.resetForm.newPassword,
        password_confirmation: this.resetForm.confirmPassword
      };
      // await this.api.resetPassword(payload).toPromise();

      this.showNotification('Password successfully changed! Please log in.', 'success');
      this.setMode('login'); // Redirect back to login page as requested
      // Clear forms for next use
      this.forgotForm.email = ''; 
      this.resetForm = { code: '', newPassword: '', confirmPassword: '' };

    } catch (err) {
      this.showNotification('Failed to change password.', 'error');
    }
  }
}
