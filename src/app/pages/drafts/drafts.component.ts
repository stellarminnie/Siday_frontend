import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { Api } from '../../core/api';

@Component({
  selector: 'app-drafts',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './drafts.component.html',
  styleUrl: './drafts.component.css',
})
export class DraftsComponent implements OnInit {
  drafts = signal<any[]>([]);
  filteredDrafts = signal<any[]>([]);
  search = '';
  sortBy = signal<'recent' | 'title' | 'status'>('recent');
  loading = signal(true);

  constructor(private api: Api, private router: Router) {}

  async ngOnInit() {
    await this.loadDrafts();
  }

  async loadDrafts() {
    this.loading.set(true);
    try {
      // Try to get drafts - if endpoint doesn't exist, use stories with draft status
      // For now, we'll simulate with empty array and show empty state
      const res: any = await this.api.library().toPromise().catch(() => ({ data: [] }));
      const allStories = Array.isArray(res) ? res : res?.data || [];
      
      // Filter for drafts (stories that aren't published)
      // In a real app, you'd have a dedicated drafts endpoint
      const drafts = allStories.filter((s: any) => s.status === 'draft' || !s.published);
      
      this.drafts.set(drafts);
      this.applyFilters();
    } catch (error) {
      console.error('Error loading drafts:', error);
      this.drafts.set([]);
      this.filteredDrafts.set([]);
    } finally {
      this.loading.set(false);
    }
  }

  applyFilters() {
    let filtered = [...this.drafts()];

    // Search filter
    if (this.search.trim()) {
      const query = this.search.trim().toLowerCase();
      filtered = filtered.filter((draft: any) =>
        draft.title?.toLowerCase().includes(query) ||
        draft.description?.toLowerCase().includes(query)
      );
    }

    // Sort
    switch (this.sortBy()) {
      case 'title':
        filtered.sort((a: any, b: any) => 
          (a.title || '').localeCompare(b.title || '')
        );
        break;
      case 'status':
        filtered.sort((a: any, b: any) => 
          (a.status || '').localeCompare(b.status || '')
        );
        break;
      case 'recent':
      default:
        filtered.sort((a: any, b: any) => {
          const dateA = new Date(a.updated_at || a.created_at || 0).getTime();
          const dateB = new Date(b.updated_at || b.created_at || 0).getTime();
          return dateB - dateA;
        });
        break;
    }

    this.filteredDrafts.set(filtered);
  }

  onSearchChange() {
    this.applyFilters();
  }

  onSortChange(sort: 'recent' | 'title' | 'status') {
    this.sortBy.set(sort);
    this.applyFilters();
  }

  formatDate(dateString: string | null | undefined): string {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  getStatusLabel(status: string | undefined): string {
    if (status === 'draft' || !status) return 'Draft';
    if (status === 'in_progress') return 'In Progress';
    return 'Draft';
  }

  getStatusClass(status: string | undefined): string {
    if (status === 'in_progress') return 'status-in-progress';
    return 'status-draft';
  }

  async continueWriting(draft: any) {
    // Navigate to create page with draft data
    this.router.navigate(['/dashboard/create'], {
      queryParams: { draftId: draft.id }
    });
  }

  async editDraft(draft: any) {
    this.router.navigate(['/dashboard/create'], {
      queryParams: { draftId: draft.id }
    });
  }

  async deleteDraft(draft: any) {
    if (!confirm(`Are you sure you want to delete "${draft.title || 'Untitled'}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await this.api.deleteStory(draft.id).toPromise();
      await this.loadDrafts();
    } catch (error) {
      console.error('Error deleting draft:', error);
      alert('Failed to delete draft. Please try again.');
    }
  }

  createNewDraft() {
    this.router.navigate(['/dashboard/create']);
  }
}
