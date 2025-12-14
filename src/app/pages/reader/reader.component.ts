import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Api } from '../../core/api';

@Component({
  selector: 'app-reader',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reader.component.html',
  styleUrl: './reader.component.css',
})
export class ReaderComponent implements OnInit {
  storyId!: string;
  story = signal<any | null>(null);
  comments = signal<any[]>([]);
  commentBody = '';
  replyToId: string | number | null = null;
  actionsOpen = signal(false);

  constructor(private route: ActivatedRoute, private api: Api, private location: Location) {}

  ngOnInit(): void {
    this.storyId = this.route.snapshot.paramMap.get('id') ?? '';
    this.loadStory();
    this.loadComments();
  }

  async loadStory() {
    const res = await this.api.story(this.storyId).toPromise();
    const s = (res as any)?.data || res;
    this.story.set(s);
  }

  async loadComments() {
    const res = await this.api.comments(this.storyId).toPromise();
    const list = Array.isArray(res) ? res : (res as any)?.data || [];
    this.comments.set(list);
  }

  goBack(): void {
    this.location.back();
  }

  async addComment() {
    if (!this.commentBody.trim()) return;
    const payload: { body: string; parent_id?: string | number } = { body: this.commentBody };
    if (this.replyToId) payload.parent_id = this.replyToId;
    await this.api.addComment(this.storyId, payload).toPromise();
    this.commentBody = '';
    this.replyToId = null;
    this.loadComments();
  }

  async rate() {
    this.actionsOpen.set(!this.actionsOpen());
  }

  async selectRating(val: number) {
    await this.api.rateStory(this.storyId, val).toPromise();
    this.actionsOpen.set(false);
    alert('Thanks for rating');
  }

  async addToLibrary() {
    await this.api.addToLibrary(this.storyId).toPromise();
    alert('Added to library');
  }

  async like(commentId: string | number) {
    await this.api.likeComment(commentId).toPromise();
    this.loadComments();
  }

  async report(commentId: string | number) {
    await this.api.reportComment(commentId, {}).toPromise();
    alert('Reported');
  }

  reply(comment: any) {
    this.replyToId = comment.id;
    this.commentBody = `@${comment.author || 'user'} `;
  }
}
