import { Component, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';

import { Api } from '../../core/api';

@Component({
  selector: 'app-chapter-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './chapter-editor.component.html',
  styleUrl: './chapter-editor.component.css',
})
export class ChapterEditorComponent implements OnInit {
  storyId: number | string | null = null;
  chapterId: number | string | null = null;
  chapterIndex: number = -1;
  
  title = '';
  content = '';
  
  autoSaveStatus = signal<'idle' | 'saving' | 'saved' | 'error'>('idle');
  saving = signal(false);
  message = signal('');
  private autoSaveTimer: any = null;

  readonly TITLE_MAX = 80;
  readonly CONTENT_MAX = 50000;

  constructor(
    private api: Api,
    private router: Router,
    private route: ActivatedRoute
  ) {
    // Auto-save effect
    effect(() => {
      if ((this.title.trim() || this.content.trim()) && this.chapterId && !this.saving()) {
        this.scheduleAutoSave();
      }
    });
  }

  async ngOnInit() {
    this.route.params.subscribe(params => {
      this.chapterId = params['id'];
    });
    
    this.route.queryParams.subscribe(queryParams => {
      this.storyId = queryParams['storyId'] || null;
      this.chapterIndex = parseInt(queryParams['chapterIndex'] || '-1');
    });

    await this.loadChapter();
  }

  async loadChapter() {
    // Check if this is a temporary/new chapter
    if (this.chapterId && String(this.chapterId).startsWith('temp-')) {
      this.title = 'Untitled Chapter';
      this.content = '';
      return;
    }

    if (!this.chapterId || !this.storyId) {
      this.title = 'Untitled Chapter';
      this.content = '';
      return;
    }

    try {
      const res: any = await this.api.storyChapter(this.storyId, this.chapterId).toPromise();
      const chapter = res?.data || res || {};
      this.title = chapter.title || 'Untitled Chapter';
      this.content = chapter.content || '';
    } catch (err) {
      console.error('Error loading chapter:', err);
      // Allow editing even if load fails (might be new chapter)
      this.title = 'Untitled Chapter';
      this.content = '';
    }
  }

  get titleCount(): number {
    return this.title.length;
  }

  get contentCount(): number {
    return this.content.length;
  }

  get wordCount(): number {
    return this.content.trim().split(/\s+/).filter(word => word.length > 0).length;
  }

  scheduleAutoSave() {
    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer);
    }
    this.autoSaveTimer = setTimeout(() => {
      if (this.chapterId && this.storyId) {
        this.autoSave();
      }
    }, 2000);
  }

  async autoSave() {
    if (!this.storyId || this.saving()) return;
    
    // Handle temporary chapters - create them first
    if (this.chapterId && String(this.chapterId).startsWith('temp-')) {
      await this.createNewChapter();
      return;
    }
    
    // Skip auto-save for chapters without valid ID
    if (!this.chapterId || this.chapterId === 'new') return;
    
    this.autoSaveStatus.set('saving');
    
    try {
      await this.api.updateChapter(this.storyId, this.chapterId, {
        title: this.title,
        content: this.content
      }).toPromise();
      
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

  async createNewChapter() {
    if (!this.storyId) return;
    
    try {
      const res: any = await this.api.createChapter(this.storyId, {
        title: this.title || 'Untitled Chapter',
        content: this.content
      }).toPromise();
      
      const newChapterId = res?.id || res?.data?.id;
      if (newChapterId) {
        // Update the URL with the new chapter ID
        this.chapterId = newChapterId;
        this.router.navigate(['/dashboard/create/chapter', newChapterId], {
          queryParams: { 
            storyId: this.storyId,
            chapterIndex: this.chapterIndex
          },
          replaceUrl: true
        });
      }
    } catch (err) {
      console.error('Error creating chapter:', err);
    }
  }

  async saveDraft() {
    if (!this.storyId) {
      this.message.set('Story not found');
      return;
    }

    this.saving.set(true);
    this.message.set('Saving...');
    
    try {
      // Handle temporary chapters - create them first
      if (this.chapterId && String(this.chapterId).startsWith('temp-')) {
        await this.createNewChapter();
        // Wait a bit for the chapter to be created
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      // Update chapter if it has a valid ID
      if (this.chapterId && !String(this.chapterId).startsWith('temp-')) {
        await this.api.updateChapter(this.storyId, this.chapterId, {
          title: this.title,
          content: this.content
        }).toPromise();
      }
      
      // Save story as draft
      await this.api.saveDraft(this.storyId).toPromise();
      this.message.set('Draft saved successfully!');
      this.saving.set(false);
      
      setTimeout(() => {
        this.message.set('');
      }, 3000);
    } catch (err) {
      console.error('Error saving draft:', err);
      this.message.set('Failed to save draft');
      this.saving.set(false);
    }
  }

  async goBack() {
    // Save before leaving if there's content
    if ((this.title.trim() || this.content.trim()) && this.storyId) {
      try {
        if (this.chapterId && String(this.chapterId).startsWith('temp-')) {
          await this.createNewChapter();
        } else if (this.chapterId && !String(this.chapterId).startsWith('temp-')) {
          await this.api.updateChapter(this.storyId, this.chapterId, {
            title: this.title,
            content: this.content
          }).toPromise();
        }
      } catch (err) {
        console.error('Error saving before leaving:', err);
      }
    }
    
    this.router.navigate(['/dashboard/create'], {
      queryParams: { storyId: this.storyId }
    });
  }
}

