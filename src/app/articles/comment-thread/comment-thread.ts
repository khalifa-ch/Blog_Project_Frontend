import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommentService } from '../comment.service';
import { Auth } from '../../auth/auth';
import { LikeService } from '../like.service';

@Component({
  selector: 'app-comment-thread',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './comment-thread.html',
  styleUrl: './comment-thread.css',
})
export class CommentThreadComponent implements OnInit {
  @Input() comment: any = null; // Le commentaire à afficher
  @Input() articleId: number = 0; // ID de l'article
  @Input() level: number = 0; // Niveau de profondeur (0 = principal)

  replyForm: FormGroup;
  showReplyForm = false;
  showEditForm = false;
  editForm: FormGroup;
  loading = false;
  likingComment = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private commentService: CommentService,
    private likeService: LikeService,
    public authService: Auth
  ) {
    this.replyForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(3)]],
    });

    this.editForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(3)]],
    });
  }

  ngOnInit(): void {
    if (this.comment && this.showEditForm) {
      this.editForm.patchValue({
        content: this.comment.content,
      });
    }
  }

  // Basculer le formulaire de réponse
  toggleReplyForm(): void {
    this.showReplyForm = !this.showReplyForm;
    if (this.showReplyForm) {
      this.showEditForm = false;
    }
  }

  // Basculer le formulaire d'édition
  toggleEditForm(): void {
    this.showEditForm = !this.showEditForm;
    if (this.showEditForm) {
      this.showReplyForm = false;
      this.editForm.patchValue({ content: this.comment.content });
    }
  }

  // Ajouter une réponse
  addReply(): void {
    if (this.replyForm.valid) {
      this.loading = true;
      this.error = '';

      const content = this.replyForm.value.content;

      this.commentService.addComment(this.articleId, content, this.comment.id).subscribe({
        next: (response) => {
          const newReply = response.comment || response;

          // Ajouter la réponse aux replies du commentaire parent
          if (!this.comment.replies) {
            this.comment.replies = [];
          }
          this.comment.replies.push(newReply);

          // Incrémenter le compteur
          this.comment.replies_count = (this.comment.replies_count || 0) + 1;

          // Reset du formulaire
          this.replyForm.reset();
          this.showReplyForm = false;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error adding reply:', error);
          this.error = "Erreur lors de l'ajout de la réponse";
          this.loading = false;
        },
      });
    }
  }

  // Modifier le commentaire
  editComment(): void {
    if (this.editForm.valid) {
      this.loading = true;
      this.error = '';

      const content = this.editForm.value.content;

      this.commentService.updateComment(this.comment.id, content).subscribe({
        next: (response) => {
          this.comment.content = content;
          this.showEditForm = false;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error updating comment:', error);
          this.error = 'Erreur lors de la modification';
          this.loading = false;
        },
      });
    }
  }

  // Supprimer le commentaire
  deleteComment(): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce commentaire ?')) {
      this.commentService.deleteComment(this.comment.id).subscribe({
        next: () => {
          // Le commentaire sera masqué ou supprimé du parent
          this.comment.deleted = true;
        },
        error: (error) => {
          console.error('Error deleting comment:', error);
          this.error = 'Erreur lors de la suppression';
        },
      });
    }
  }

  // Liker/Unliker le commentaire
  toggleLike(): void {
    if (!this.authService.isLoggedIn()) {
      return;
    }

    this.likingComment = true;

    this.likeService.toggleLike(this.comment.id, 'Comment').subscribe({
      // ← Changé
      next: (response) => {
        this.comment.likes_count = response.likes_count;
        this.comment.is_liked = response.liked; // ← Votre API retourne 'liked'
        this.likingComment = false;
      },
      error: (error) => {
        console.error('Error toggling like:', error);
        this.likingComment = false;
      },
    });
  }

  // Vérifier si l'utilisateur peut modifier/supprimer
  canEditComment(): boolean {
    return this.authService.isLoggedIn() && this.authService.user()?.id === this.comment.user_id;
  }

  // Calculer l'indentation en fonction du niveau
  getIndentClass(): string {
    return `indent-level-${Math.min(this.level, 5)}`; // Max 5 niveaux
  }
}
