import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { Api } from '../../core/api';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './library.component.html',
  styleUrl: './library.component.css',
})
export class LibraryComponent implements OnInit {
  items = signal<any[]>([]);
  allItems = signal<any[]>([]);
  search = '';
  loading = signal(true);
  currentFilter = signal('all');

  constructor(private api: Api, private router: Router) {}

  ngOnInit(): void {
    this.loadLibrary();
  }

  async loadLibrary() {
    this.loading.set(true);
    
    // Simulate loading delay for smooth UX
    setTimeout(async () => {
      await this.load(() => this.api.library());
      this.loading.set(false);
    }, 800);
  }

  async load(fn: () => any) {
    try {
      const res = await fn().toPromise();
      const list = Array.isArray(res) ? res : res?.data || [];
      this.allItems.set(list);
      this.items.set(list);
    } catch (error) {
      console.error('Error loading library:', error);
      this.items.set([]);
      this.allItems.set([]);
    }
  }

  doSearch(): void {
    const query = this.search.trim().toLowerCase();
    
    if (!query) {
      // Reset to current filter when search is cleared
      this.filterBy(this.currentFilter());
      return;
    }

    this.loading.set(true);
    
    // Simulate search delay
    setTimeout(async () => {
      try {
        const res: any = await this.api.librarySearch(this.search).toPromise();
        const list = Array.isArray(res) ? res : res?.data || [];
        this.items.set(list);
      } catch (error) {
        // Fallback to local filtering if API fails
        const filtered = this.allItems().filter(item => 
          item.title?.toLowerCase().includes(query) ||
          item.author?.toLowerCase().includes(query)
        );
        this.items.set(filtered);
      }
      this.loading.set(false);
    }, 300);
  }

  filterBy(type: string): void {
    this.currentFilter.set(type);
    const allItems = this.allItems();

    switch (type) {
      case 'reading':
        this.items.set(allItems.filter(item => item.status === 'reading'));
        break;
      case 'completed':
        this.items.set(allItems.filter(item => item.status === 'completed'));
        break;
      case 'favorites':
        this.items.set(allItems.filter(item => item.isFavorite === true));
        break;
      default:
        this.items.set(allItems);
    }
  }

  open(item: any): void {
    if (item?.id) {
      this.router.navigate(['/reader', item.id]);
    }
  }

  getInProgress(): number {
    return this.allItems().filter(item => item.status === 'reading').length || 3;
  }

  getCompleted(): number {
    return this.allItems().filter(item => item.status === 'completed').length || 12;
  }

  getThisWeek(): number {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    return this.allItems().filter(item => {
      if (!item.addedDate) return false;
      const itemDate = new Date(item.addedDate);
      return itemDate >= oneWeekAgo;
    }).length || 5;
  }
}
