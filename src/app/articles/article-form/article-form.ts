import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ArticleService } from '../article.service';
import { Auth } from '../../auth/auth';

@Component({
  selector: 'app-article-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './article-form.html',
  styleUrl: './article-form.css',
})
export class ArticleFormComponent implements OnInit {
  articleForm: FormGroup;
  isEditMode = false;
  articleId: number | null = null;
  loading = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private articleService: ArticleService,
    public authService: Auth
  ) {
    this.articleForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      content: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  ngOnInit(): void {
    // Vérifier si c'est un mode édition
    this.route.params.subscribe((params) => {
      if (params['id']) {
        this.isEditMode = true;
        this.articleId = +params['id'];
        this.loadArticle(this.articleId);
      }
    });
  }

  loadArticle(id: number): void {
    this.loading = true;
    this.articleService.getById(id).subscribe({
      next: (response) => {
        const article = response.data || response;
        this.articleForm.patchValue({
          title: article.title,
          content: article.content,
        });
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading article:', error);
        this.error = 'Article non trouvé';
        this.loading = false;
      },
    });
  }

  onSubmit(): void {
    if (this.articleForm.valid) {
      this.loading = true;
      this.error = '';

      const articleData = this.articleForm.value;

      if (this.isEditMode && this.articleId) {
        // Mode édition
        this.articleService.update(this.articleId, articleData).subscribe({
          next: (response) => {
            console.log('Article updated successfully', response);
            this.router.navigate(['/articles', this.articleId]);
          },
          error: (error) => {
            console.error('Error updating article:', error);
            this.error = 'Erreur lors de la modification';
            this.loading = false;
          },
        });
      } else {
        // Mode création
        this.articleService.create(articleData).subscribe({
          next: (response) => {
            console.log('Article created successfully', response);
            const newArticleId = response.data?.id || response.id;
            this.router.navigate(['/articles']);
          },
          error: (error) => {
            console.error('Error creating article:', error);
            this.error = 'Erreur lors de la création';
            this.loading = false;
          },
        });
      }
    }
  }

  cancel(): void {
    if (this.isEditMode && this.articleId) {
      this.router.navigate(['/articles', this.articleId]);
    } else {
      this.router.navigate(['/articles']);
    }
  }
}
