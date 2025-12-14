import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AdminApi } from '../../core/admin-api';
import { Auth } from '../../core/auth';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent {
  email = '';
  password = '';
  message = signal('');
  pending = signal<any[]>([]);
  featured = signal<any[]>([]);
  reports = signal<any[]>([]);

  constructor(private admin: AdminApi, private auth: Auth) {}

  async login() {
    this.message.set('Signing in...');
    try {
      await this.admin.login({ email: this.email, password: this.password }).toPromise();
      this.message.set('Logged in');
      this.loadAll();
    } catch (err) {
      console.error(err);
      this.message.set('Login failed');
    }
  }

  async loadAll() {
    this.loadList(this.admin.pending(), this.pending);
    this.loadList(this.admin.featured(), this.featured);
    this.loadList(this.admin.reports(), this.reports);
  }

  async loadList(obs: any, target: (v: any[]) => void) {
    const res = await obs.toPromise();
    const list = Array.isArray(res) ? res : res?.data || [];
    target(list);
  }

  async approve(id: any) { await this.admin.approveStory(id).toPromise(); this.loadAll(); }
  async reject(id: any) { await this.admin.rejectStory(id).toPromise(); this.loadAll(); }
  async unfeature(id: any) { await this.admin.unfeatureStory(id).toPromise(); this.loadAll(); }
  async resolve(id: any) { await this.admin.resolveReport(id).toPromise(); this.loadAll(); }
}
