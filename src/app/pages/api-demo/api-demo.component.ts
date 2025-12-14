import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Api } from '../../core/api';
import { environment } from '../../../environment/environment';

/**
 * Example component demonstrating API integration with Laravel backend
 * This component fetches and displays data from various API endpoints
 */
@Component({
  selector: 'app-api-demo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="api-demo-container">
      <h1>API Integration Demo</h1>
      
      <div class="info-section">
        <h2>Configuration</h2>
        <p><strong>API Base URL:</strong> {{ apiBaseUrl }}</p>
        <p><strong>Environment:</strong> {{ isProduction ? 'Production' : 'Development' }}</p>
      </div>

      <div class="demo-section">
        <h2>Featured Stories</h2>
        @if (loading()) {
          <p>Loading...</p>
        } @else if (featured().length > 0) {
          <div class="stories-grid">
            @for (story of featured(); track story.id) {
              <div class="story-card">
                <h3>{{ story.title || 'Untitled' }}</h3>
                <p>{{ story.description || 'No description' }}</p>
                <small>ID: {{ story.id }}</small>
              </div>
            }
          </div>
        } @else {
          <p>No featured stories found. Make sure the backend is running and has data.</p>
        }
      </div>

      <div class="demo-section">
        <h2>Trending Stories</h2>
        @if (loadingTrending()) {
          <p>Loading...</p>
        } @else if (trending().length > 0) {
          <div class="stories-grid">
            @for (story of trending(); track story.id) {
              <div class="story-card">
                <h3>{{ story.title || 'Untitled' }}</h3>
                <p>{{ story.description || 'No description' }}</p>
                <small>ID: {{ story.id }}</small>
              </div>
            }
          </div>
        } @else {
          <p>No trending stories found.</p>
        }
      </div>

      <div class="demo-section">
        <h2>Latest Stories</h2>
        @if (loadingLatest()) {
          <p>Loading...</p>
        } @else if (latest().length > 0) {
          <div class="stories-grid">
            @for (story of latest(); track story.id) {
              <div class="story-card">
                <h3>{{ story.title || 'Untitled' }}</h3>
                <p>{{ story.description || 'No description' }}</p>
                <small>ID: {{ story.id }}</small>
              </div>
            }
          </div>
        } @else {
          <p>No latest stories found.</p>
        }
      </div>

      @if (error()) {
        <div class="error-section">
          <h3>Error</h3>
          <p>{{ error() }}</p>
          <p><small>Make sure the Laravel backend is running on {{ apiBaseUrl }}</small></p>
        </div>
      }
    </div>
  `,
  styles: [`
    .api-demo-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    h1 {
      color: #333;
      margin-bottom: 2rem;
    }

    .info-section {
      background: #f5f5f5;
      padding: 1rem;
      border-radius: 8px;
      margin-bottom: 2rem;
    }

    .info-section p {
      margin: 0.5rem 0;
    }

    .demo-section {
      margin-bottom: 3rem;
    }

    .demo-section h2 {
      color: #555;
      margin-bottom: 1rem;
      border-bottom: 2px solid #007bff;
      padding-bottom: 0.5rem;
    }

    .stories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 1rem;
      margin-top: 1rem;
    }

    .story-card {
      background: white;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 1rem;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .story-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0,0,0,0.15);
    }

    .story-card h3 {
      margin: 0 0 0.5rem 0;
      color: #333;
      font-size: 1.1rem;
    }

    .story-card p {
      margin: 0.5rem 0;
      color: #666;
      font-size: 0.9rem;
    }

    .story-card small {
      color: #999;
      font-size: 0.8rem;
    }

    .error-section {
      background: #fee;
      border: 1px solid #fcc;
      border-radius: 8px;
      padding: 1rem;
      margin-top: 2rem;
    }

    .error-section h3 {
      color: #c00;
      margin-top: 0;
    }
  `]
})
export class ApiDemoComponent implements OnInit {
  featured = signal<any[]>([]);
  trending = signal<any[]>([]);
  latest = signal<any[]>([]);
  loading = signal(false);
  loadingTrending = signal(false);
  loadingLatest = signal(false);
  error = signal<string | null>(null);

  apiBaseUrl = environment.apiBase;
  isProduction = environment.production;

  constructor(private api: Api) {}

  ngOnInit(): void {
    this.loadData();
  }

  async loadData(): Promise<void> {
    try {
      // Load featured stories
      this.loading.set(true);
      this.error.set(null);
      
      const featuredRes = await this.api.landingFeatured().toPromise();
      this.featured.set(this.extractArray(featuredRes));
      this.loading.set(false);

      // Load trending stories
      this.loadingTrending.set(true);
      const trendingRes = await this.api.landingTrending().toPromise();
      this.trending.set(this.extractArray(trendingRes));
      this.loadingTrending.set(false);

      // Load latest stories
      this.loadingLatest.set(true);
      const latestRes = await this.api.landingLatest().toPromise();
      this.latest.set(this.extractArray(latestRes));
      this.loadingLatest.set(false);
    } catch (err: any) {
      console.error('Error loading data:', err);
      this.error.set(err?.message || 'Failed to load data from API. Make sure the backend is running.');
      this.loading.set(false);
      this.loadingTrending.set(false);
      this.loadingLatest.set(false);
    }
  }

  private extractArray(data: any): any[] {
    if (Array.isArray(data)) {
      return data;
    }
    if (data?.data && Array.isArray(data.data)) {
      return data.data;
    }
    if (data?.stories && Array.isArray(data.stories)) {
      return data.stories;
    }
    return [];
  }
}

