import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ArticleService } from '../article.service';
import { Auth } from '../../auth/auth';

@Component({
  selector: 'app-article-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './article-list.html',
  styleUrl: './article-list.css',
})
export class ArticleListComponent implements OnInit {
  articles: any[] = [];
  loading = false;
  error = '';

  constructor(private articleService: ArticleService, public authService: Auth) {}

  ngOnInit(): void {
    this.loadArticles();
  }

  loadArticles(): void {
    this.loading = true;
    this.error = '';

    this.articleService.getAll().subscribe({
      next: (response) => {
        this.articles = response.data || response;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading articles:', error);
        this.error = 'Erreur lors du chargement des articles';
        this.loading = false;
      },
    });
  }

  deleteArticle(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) {
      this.articleService.delete(id).subscribe({
        next: () => {
          this.articles = this.articles.filter((article) => article.id !== id);
        },
        error: (error) => {
          console.error('Error deleting article:', error);
          this.error = 'Erreur lors de la suppression';
        },
      });
    }
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        console.log('Logout successful');
      },
      error: (error) => {
        console.error('Logout error:', error);
      },
    });
  }
}
