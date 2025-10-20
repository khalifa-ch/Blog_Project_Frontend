import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ArticleService } from '../article.service';
import { CommentService } from '../comment.service';  
import { LikeService } from '../like.service';  // ← Ajout uniquement
import { CommentThreadComponent } from '../comment-thread/comment-thread';  
import { Auth } from '../../auth/auth';

@Component({
  selector: 'app-article-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, CommentThreadComponent],  
  templateUrl: './article-detail.html',
  styleUrl: './article-detail.css',
})
export class ArticleDetailComponent implements OnInit {
  article: any = null;
  comments: any[] = [];  
  commentForm: FormGroup;  
  loading = false;
  loadingComments = false;  
  likingArticle = false;  // ← Ajout uniquement
  error = '';

  constructor(
    private route: ActivatedRoute,
    private articleService: ArticleService,
    private commentService: CommentService, 
    private likeService: LikeService,  // ← Ajout uniquement
    private fb: FormBuilder,  
    public authService: Auth
  ) {
    this.commentForm = this.fb.group({
      content: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = +params['id'];
      this.loadArticle(id);
      this.loadComments(id);
    });
  }

  loadArticle(id: number): void {
    this.loading = true;
    this.error = '';

    this.articleService.getById(id).subscribe({
      next: (response) => {
        this.article = response.data || response;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading article:', error);
        this.error = 'Article non trouvé';
        this.loading = false;
      },
    });
  }

  loadComments(articleId: number): void {
    this.loadingComments = true;
    
    this.commentService.getComments(articleId).subscribe({
      next: (response) => {
        this.comments = response || [];
        this.loadingComments = false;
      },
      error: (error) => {
        console.error('Error loading comments:', error);
        this.loadingComments = false;
      }
    });
  }

  addComment(): void {
    if (this.commentForm.valid && this.article) {
      this.loading = true;
      this.error = '';

      const content = this.commentForm.value.content;

      this.commentService.addComment(this.article.id, content).subscribe({
        next: (response) => {
          const newComment = response.comment || response;
          this.comments.unshift(newComment);
          this.commentForm.reset();
          this.loading = false;
          
          if (this.article.comments_count !== undefined) {
            this.article.comments_count++;
          }
        },
        error: (error) => {
          console.error('Error adding comment:', error);
          this.error = 'Erreur lors de l\'ajout du commentaire';
          this.loading = false;
        }
      });
    }
  }

  // ← Nouvelle méthode UNIQUEMENT
  toggleArticleLike(): void {
    if (!this.authService.isLoggedIn()) {
      return;
    }

    this.likingArticle = true;

    this.likeService.toggleLike(this.article.id, 'Article').subscribe({
      next: (response) => {
        this.article.is_liked = response.liked;  // Votre API retourne 'liked'
        this.article.likes_count = response.likes_count;
        this.likingArticle = false;
      },
      error: (error) => {
        console.error('Error toggling article like:', error);
        this.error = 'Erreur lors du like';
        this.likingArticle = false;
      }
    });
  }

  deleteArticle(): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) {
      this.articleService.delete(this.article.id).subscribe({
        next: () => {
          window.location.href = '/articles';
        },
        error: (error) => {
          console.error('Error deleting article:', error);
          this.error = 'Erreur lors de la suppression';
        },
      });
    }
  }
}