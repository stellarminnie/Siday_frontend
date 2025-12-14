import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  WritableSignal,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { Api } from '../../core/api';

type StoryItem = {
  id?: number | string;
  title?: string;
  author?: string;
  cover?: string;
  description?: string;
  [key: string]: unknown;
};

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingComponent implements OnInit {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  currentYear = new Date().getFullYear();

  featured = signal<StoryItem[]>([]);
  trending = signal<StoryItem[]>([]);
  latest = signal<StoryItem[]>([]);
  selected = signal<StoryItem | null>(null);
  showAuthPrompt = signal(false);
new: any;

  ngOnInit(): void {
    this.loadList(this.api.landingFeatured(), this.featured);
    this.loadList(this.api.landingTrending(), this.trending);
    this.loadList(this.api.landingLatest(), this.latest);
  }

  openPreview(item: StoryItem) {
    this.selected.set(item);
    this.showAuthPrompt.set(true);
  }

  closePreview() {
    this.showAuthPrompt.set(false);
  }

  scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  });
}

  goAuth(path: 'login' | 'signup') {
    this.router.navigateByUrl(`/${path}`);
  }

  private loadList<T>(source: Observable<T>, target: WritableSignal<StoryItem[]>) {
    source.subscribe({
      next: (res: any) => {
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        target.set(list as StoryItem[]);
      },
      error: (err: unknown) => console.error('Failed to load landing data', err),
    });
  }
}
