import { Component, signal, effect, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { filter, Subscription } from 'rxjs';

import { Api } from '../../core/api';

@Component({
  selector: 'app-create',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './create.component.html',
  styleUrl: './create.component.css',
})
export class CreateComponent implements OnInit, OnDestroy {
  title = '';
  description = '';
  chapters = signal<{ id?: number | string; title: string; content: string; updated_at?: string }[]>([]);
  coverFile: File | null = null;
  coverPreview = signal<string | null>(null);
  storyId: number | string | null = null;
  message = signal('');
  autoSaveStatus = signal<'idle' | 'saving' | 'saved' | 'error'>('idle');
  saving = signal(false);
  private autoSaveTimer: any = null;
  private routerSubscription?: Subscription;

  // Character limits
  readonly TITLE_MAX = 100;
  readonly DESCRIPTION_MAX = 500;
  readonly CHAPTER_TITLE_MAX = 80;
  readonly CHAPTER_CONTENT_MAX = 10000;

  constructor(private api: Api, private router: Router) {
    // Auto-save effect - only runs after story is created
    effect(() => {
      const hasContent = this.title.trim() || this.description.trim() || this.chapters().length > 0;
      if (hasContent && this.storyId && !this.saving()) {
        this.scheduleAutoSave();
      }
    });
  }

  ngOnInit() {
    // Check for storyId in query params
    this.router.routerState.root.queryParams.subscribe(params => {
      if (params['storyId']) {
        this.storyId = params['storyId'];
        this.loadChapters();
      }
    });

    // Reload chapters when returning from editor
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        if (event.url === '/dashboard/create' && this.storyId) {
          this.loadChapters();
        }
      });
  }

  ngOnDestroy() {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  async loadChapters() {
    if (!this.storyId) return;
    
    try {
      const res: any = await this.api.storyChapters(this.storyId).toPromise();
      const chapters = Array.isArray(res) ? res : res?.data || [];
      this.chapters.set(chapters.map((ch: any) => ({
        id: ch.id,
        title: ch.title || 'Untitled Chapter',
        content: ch.content || '',
        updated_at: ch.updated_at || ch.created_at
      })));
    } catch (err) {
      console.error('Error loading chapters:', err);
    }
  }

  get titleCount(): number {
    return this.title.length;
  }

  get descriptionCount(): number {
    return this.description.length;
  }

  getChapterTitleCount(index: number): number {
    return this.chapters()[index]?.title.length || 0;
  }

  getChapterContentCount(index: number): number {
    return this.chapters()[index]?.content.length || 0;
  }

  async addChapter() {
    // Ensure story exists first
    if (!this.storyId && this.title.trim()) {
      await this.ensureStoryExists();
    }
    
    if (!this.storyId) {
      this.message.set('Please enter a story title first');
      setTimeout(() => this.message.set(''), 3000);
      return;
    }

    // Create new chapter via API
    try {
      const res: any = await this.api.createChapter(this.storyId, {
        title: 'Untitled Chapter',
        content: ''
      }).toPromise();
      
      const chapterId = res?.id || res?.data?.id;
      const newChapter = { 
        id: chapterId, 
        title: 'Untitled Chapter', 
        content: '',
        updated_at: new Date().toISOString()
      };
      
      this.chapters.set([...this.chapters(), newChapter]);
      
      // Navigate to edit the new chapter immediately
      this.router.navigate(['/dashboard/create/chapter', chapterId], {
        queryParams: { 
          storyId: this.storyId,
          chapterIndex: this.chapters().length - 1
        }
      });
    } catch (err) {
      console.error('Error creating chapter:', err);
      // Fallback: add locally and navigate
      const tempId = `temp-${Date.now()}`;
      const newChapter = { 
        id: tempId, 
        title: 'Untitled Chapter', 
        content: '',
        updated_at: new Date().toISOString()
      };
      this.chapters.set([...this.chapters(), newChapter]);
      
      // Navigate to edit
      this.router.navigate(['/dashboard/create/chapter', tempId], {
        queryParams: { 
          storyId: this.storyId,
          chapterIndex: this.chapters().length - 1
        }
      });
    }
  }

  async ensureStoryExists() {
    if (this.storyId) return;
    
    const payload: any = {
      title: this.title || 'Untitled Story',
      description: this.description,
      chapters: [],
    };
    
    try {
      const res: any = await this.api.createStory(payload).toPromise();
      this.storyId = res?.id || res?.data?.id;
      // Update URL with story ID
      this.router.navigate(['/dashboard/create'], {
        queryParams: { storyId: this.storyId },
        replaceUrl: true
      });
    } catch (err) {
      console.error('Error creating story:', err);
    }
  }

  editChapter(index: number) {
    const chapter = this.chapters()[index];
    if (!chapter) return;
    
    // Ensure story exists
    if (!this.storyId && this.title.trim()) {
      // Story will be created when navigating
    }
    
    // Use chapter ID or index as fallback
    const chapterId = chapter.id || index;
    
    // Navigate to chapter editor
    this.router.navigate(['/dashboard/create/chapter', chapterId], {
      queryParams: { 
        storyId: this.storyId,
        chapterIndex: index
      }
    });
  }
  
  // Make chapter title clickable to edit
  onChapterClick(index: number) {
    this.editChapter(index);
  }

  async deleteChapter(index: number) {
    const chapter = this.chapters()[index];
    if (!chapter) return;
    
    if (!confirm(`Are you sure you want to delete "${chapter.title || 'this chapter'}"? This action cannot be undone.`)) {
      return;
    }

    // Delete via API if chapter has an ID
    if (chapter.id && this.storyId && typeof chapter.id === 'number') {
      try {
        await this.api.deleteChapter(this.storyId, chapter.id).toPromise();
      } catch (err) {
        console.error('Error deleting chapter:', err);
      }
    }

    // Remove from local list
    const next = [...this.chapters()];
    next.splice(index, 1);
    this.chapters.set(next);
  }

  getChapterWordCount(index: number): number {
    const content = this.chapters()[index]?.content || '';
    return content.trim().split(/\s+/).filter(word => word.length > 0).length;
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  onFile(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length) {
      this.coverFile = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.coverPreview.set(e.target?.result as string);
      };
      reader.readAsDataURL(this.coverFile);
    }
  }

  removeCover() {
    this.coverFile = null;
    this.coverPreview.set(null);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (input) input.value = '';
  }

  scheduleAutoSave() {
    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer);
    }
    this.autoSaveTimer = setTimeout(() => {
      if (this.storyId) {
        this.autoSave();
      }
    }, 2000); // Auto-save after 2 seconds of inactivity
  }

  async autoSave() {
    if (!this.storyId || this.saving()) return;
    
    this.autoSaveStatus.set('saving');
    const payload: any = {
      title: this.title,
      description: this.description,
      chapters: this.chapters(),
    };
    
    try {
      await this.api.updateStory(this.storyId, payload).toPromise();
      this.autoSaveStatus.set('saved');
      setTimeout(() => {
        if (this.autoSaveStatus() === 'saved') {
          this.autoSaveStatus.set('idle');
        }
      }, 3000);
    } catch (err) {
      console.error('Auto-save failed:', err);
      this.autoSaveStatus.set('error');
      setTimeout(() => {
        if (this.autoSaveStatus() === 'error') {
          this.autoSaveStatus.set('idle');
        }
      }, 3000);
    }
  }

  async saveDraft() {
    if (!this.title.trim()) {
      this.message.set('Please enter a title to save as draft');
      return;
    }

    this.saving.set(true);
    this.message.set('Saving draft...');
    
    const payload: any = {
      title: this.title,
      description: this.description,
      chapters: this.chapters(),
    };
    
    try {
      if (!this.storyId) {
        const res: any = await this.api.createStory(payload).toPromise();
        this.storyId = res?.id || res?.data?.id;
      } else {
        await this.api.updateStory(this.storyId, payload).toPromise();
      }
      
      // Save as draft
      await this.api.saveDraft(this.storyId!).toPromise();
      
      if (this.coverFile) {
        await this.api.uploadStoryCover(this.storyId!, this.coverFile).toPromise();
      }
      
      this.message.set('Draft saved successfully!');
      this.saving.set(false);
      
      setTimeout(() => {
        this.message.set('');
      }, 3000);
    } catch (err) {
      console.error(err);
      this.message.set('Failed to save draft. Please try again.');
      this.saving.set(false);
    }
  }

  async publish() {
    if (!this.title.trim()) {
      this.message.set('Please enter a title');
      return;
    }

    if (this.chapters().length === 0 || !this.chapters().some(ch => ch.content.trim().length > 0)) {
      this.message.set('Please add at least one chapter with content');
      return;
    }

    this.saving.set(true);
    this.message.set('Publishing your story...');
    
    const payload: any = {
      title: this.title,
      description: this.description,
      chapters: this.chapters(),
    };
    
    try {
      if (!this.storyId) {
        const res: any = await this.api.createStory(payload).toPromise();
        this.storyId = res?.id || res?.data?.id;
      } else {
        await this.api.updateStory(this.storyId, payload).toPromise();
      }
      
      await this.api.publishStory(this.storyId!).toPromise();
      
      if (this.coverFile) {
        await this.api.uploadStoryCover(this.storyId!, this.coverFile).toPromise();
      }
      
      this.message.set('Story published successfully!');
      this.saving.set(false);
      
      // Redirect or show success message
      setTimeout(() => {
        this.message.set('');
      }, 5000);
    } catch (err) {
      console.error(err);
      this.message.set('Failed to publish. Please try again.');
      this.saving.set(false);
    }
  }

  get canPublish(): boolean {
    return this.title.trim().length > 0 && 
           this.chapters().length > 0 && 
           this.chapters().some(ch => ch.content.trim().length > 0);
  }

  get canSaveDraft(): boolean {
    return this.title.trim().length > 0;
  }

  navigateToChapters() {
    // Navigate to chapter writing interface
    if (this.storyId) {
      this.router.navigate(['/dashboard/create/chapters'], {
        queryParams: { storyId: this.storyId }
      });
    }
  }
}
