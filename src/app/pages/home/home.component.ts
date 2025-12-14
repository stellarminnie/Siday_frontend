import { Component, OnInit, signal, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Api } from '../../core/api';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, AfterViewInit {
  @ViewChild('carouselElement') carouselElementRef?: ElementRef<HTMLElement>;
  
  featured = signal<any[]>([]);
  trending = signal<any[]>([]);
  latest = signal<any[]>([]);
  results = signal<any[]>([]);
  search = '';
  searchInput = ''; // Separate search input for search section
  loading = signal(false);
  selected = signal<any | null>(null);
  overviewOpen = signal(false);
  carouselScrollPosition = signal(0);

  constructor(private api: Api, private router: Router) {}

  ngAfterViewInit() {
    if (this.carouselElementRef) {
      this.carouselElementRef.nativeElement.addEventListener('scroll', (e) => {
        this.onCarouselScroll(e);
      });
      // Initial check for scroll position
      setTimeout(() => {
        this.onCarouselScroll({ target: this.carouselElementRef!.nativeElement } as any);
      }, 100);
    }
  }

  ngOnInit(): void {
    this.loadSection(this.api.homeFeatured(), this.featured);
    this.loadSection(this.api.homeTrending(), this.trending);
    this.loadSection(this.api.homeLatest(), this.latest);
  }

  async loadSection<T>(obs: any, target: (v: any[]) => void) {
    this.loading.set(true);
    try {
      const res = await obs.toPromise();
      const list = Array.isArray(res) ? res : res?.data || [];
      target(list);
    } finally {
      this.loading.set(false);
    }
  }

  async doSearch() {
    const query = this.search.trim();
    if (!query) {
      this.results.set([]);
      return;
    }
    this.loading.set(true);
    try {
      const res = await this.api.homeSearch(query).toPromise();
      const list = Array.isArray(res) ? res : (res as any)?.data || [];
      this.results.set(list);
    } catch (err) {
      console.error('Search error:', err);
      this.results.set([]);
    } finally {
      this.loading.set(false);
    }
  }

  doSearchInSection() {
    this.search = this.searchInput;
    this.doSearch();
  }

  scrollCarousel(direction: 'left' | 'right') {
    if (!this.carouselElementRef) return;
    const carousel = this.carouselElementRef.nativeElement;
    const scrollAmount = 340; // Card width + gap
    const currentScroll = carousel.scrollLeft;
    const newScroll = direction === 'left' 
      ? currentScroll - scrollAmount 
      : currentScroll + scrollAmount;
    
    carousel.scrollTo({
      left: newScroll,
      behavior: 'smooth'
    });
  }

  onCarouselScroll(event: Event) {
    const target = event.target as HTMLElement;
    this.carouselScrollPosition.set(target.scrollLeft);
  }

  canScrollLeft(): boolean {
    return this.carouselScrollPosition() > 10; // 10px threshold
  }

  canScrollRight(): boolean {
    if (!this.carouselElementRef) return false;
    const carousel = this.carouselElementRef.nativeElement;
    const maxScroll = carousel.scrollWidth - carousel.clientWidth;
    return this.carouselScrollPosition() < maxScroll - 10; // 10px threshold
  }

  preview(item: any) {
    this.selected.set(item);
    this.overviewOpen.set(true);
  }

  closePreview() {
    this.overviewOpen.set(false);
  }

  open(item?: any) {
    const target = item || this.selected();
    if (!target) return;
    this.router.navigate(['/reader', target.id]);
    this.overviewOpen.set(false);
  }

  async addToLibrary(item?: any) {
    const target = item || this.selected();
    if (!target?.id) return;
    try {
      await this.api.addToLibrary(target.id).toPromise();
      this.overviewOpen.set(false);
      // Show success feedback (could be enhanced with toast)
    } catch (err) {
      console.error('Error adding to library:', err);
    }
  }

  async rate(val: number) {
    const target = this.selected();
    if (!target?.id) return;
    try {
      await this.api.rateStory(target.id, val).toPromise();
      // Could show toast notification here
    } catch (err) {
      console.error('Error rating story:', err);
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}
