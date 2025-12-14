import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { Api } from '../../core/api';
import { Auth } from '../../core/auth';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './account.component.html',
  styleUrl: './account.component.css',
})
export class AccountComponent implements OnInit {
  // Form fields
  username = '';
  bio = '';
  name = '';
  birthday = '';
  email = '';
  
  // Initial values for change detection
  private initialUsername = '';
  private initialBio = '';
  private initialAvatar: string | null = null;
  
  // State management
  avatarPreview = signal<string | null>(null);
  avatarFile: File | null = null;
  usernameLocked = signal(false);
  saving = signal(false);
  saveStatus = signal<'idle' | 'saving' | 'saved' | 'error'>('idle');
  toastMessage = signal('');
  showDeleteConfirm = signal(false);
  
  private readonly usernameKey = 'siday_username_changed_at';

  constructor(private api: Api, private auth: Auth, private router: Router) {}

  async ngOnInit() {
    try {
      const res = await this.api.me().toPromise();
      const u: any = (res as any)?.data || res || {};
      this.username = u.username || '';
      this.bio = u.bio || '';
      this.name = u.name || '';
      this.birthday = u.birthday || '';
      this.email = u.email || '';
      this.avatarPreview.set(u.avatar || null);
      
      // Store initial values
      this.initialUsername = this.username;
      this.initialBio = this.bio;
      this.initialAvatar = u.avatar || null;
      
      this.checkUsernameLock();
    } catch (err) {
      console.error(err);
      this.router.navigateByUrl('/login');
    }
  }

  // Computed property to check if form has changes
  hasChanges = computed(() => {
    return this.username !== this.initialUsername ||
           this.bio !== this.initialBio ||
           this.avatarFile !== null ||
           this.avatarPreview() !== this.initialAvatar;
  });

  onAvatar(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      this.avatarFile = input.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        this.avatarPreview.set(reader.result as string);
      };
      reader.readAsDataURL(this.avatarFile);
    }
  }

  removeAvatar() {
    this.avatarFile = null;
    this.avatarPreview.set(this.initialAvatar);
  }

  async save() {
    if (!this.hasChanges()) return;

    this.saving.set(true);
    this.saveStatus.set('saving');

    try {
      // Update username lock if changed
      if (this.initialUsername !== this.username) {
        localStorage.setItem(this.usernameKey, Date.now().toString());
        this.initialUsername = this.username;
        this.checkUsernameLock();
      }

      // TODO: Connect to backend profile update endpoint
      // await this.api.updateProfile({ username, bio, avatar }).toPromise();

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Update initial values
      this.initialBio = this.bio;
      this.initialAvatar = this.avatarPreview();
      this.avatarFile = null;

      this.saveStatus.set('saved');
      this.showToast('Settings saved successfully');
      
      setTimeout(() => {
        if (this.saveStatus() === 'saved') {
          this.saveStatus.set('idle');
        }
      }, 3000);
    } catch (err) {
      console.error('Error saving settings:', err);
      this.saveStatus.set('error');
      this.showToast('Failed to save settings. Please try again.');
      setTimeout(() => {
        if (this.saveStatus() === 'error') {
          this.saveStatus.set('idle');
        }
      }, 3000);
    } finally {
      this.saving.set(false);
    }
  }

  async logout() {
    if (!confirm('Are you sure you want to logout?')) return;
    
    try {
      await this.api.logout().toPromise();
      this.auth.clear();
      this.router.navigateByUrl('/login');
    } catch (err) {
      console.error('Error logging out:', err);
      this.showToast('Failed to logout. Please try again.');
    }
  }

  async deleteAccount() {
    if (!this.showDeleteConfirm()) {
      this.showDeleteConfirm.set(true);
      return;
    }

    // Second confirmation
    const confirmText = prompt('Type "DELETE" to confirm account deletion:');
    if (confirmText !== 'DELETE') {
      this.showDeleteConfirm.set(false);
      return;
    }

    try {
      // TODO: Connect to delete account endpoint
      // await this.api.deleteAccount().toPromise();
      
      this.showToast('Account deletion requested. This action cannot be undone.');
      // Redirect to login after deletion
      setTimeout(() => {
        this.auth.clear();
        this.router.navigateByUrl('/login');
      }, 2000);
    } catch (err) {
      console.error('Error deleting account:', err);
      this.showToast('Failed to delete account. Please contact support.');
      this.showDeleteConfirm.set(false);
    }
  }

  cancelDelete() {
    this.showDeleteConfirm.set(false);
  }

  private showToast(message: string) {
    this.toastMessage.set(message);
    setTimeout(() => {
      this.toastMessage.set('');
    }, 4000);
  }

  private checkUsernameLock() {
    const ts = localStorage.getItem(this.usernameKey);
    if (!ts) {
      this.usernameLocked.set(false);
      return;
    }
    const last = Number(ts);
    const thirtyDays = 1000 * 60 * 60 * 24 * 30;
    this.usernameLocked.set(Date.now() - last < thirtyDays);
  }

  getUsernameLockMessage(): string {
    if (!this.usernameLocked()) return '';
    const ts = localStorage.getItem(this.usernameKey);
    if (!ts) return '';
    const last = Number(ts);
    const thirtyDays = 1000 * 60 * 60 * 24 * 30;
    const remaining = thirtyDays - (Date.now() - last);
    const days = Math.ceil(remaining / (1000 * 60 * 60 * 24));
    return `You can change your username again in ${days} day${days !== 1 ? 's' : ''}`;
  }
}
