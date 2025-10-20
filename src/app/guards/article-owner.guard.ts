import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { Observable, map, catchError, of } from 'rxjs';
import { ArticleService } from '../articles/article.service';
import { Auth } from '../auth/auth';

@Injectable({
  providedIn: 'root',
})
export class ArticleOwnerGuard implements CanActivate {
  constructor(
    private articleService: ArticleService,
    private authService: Auth,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    const articleId = +route.params['id'];

    // Vérifier si l'utilisateur est propriétaire de l'article
    return this.articleService.getById(articleId).pipe(
      map((response) => {
        const article = response.data || response;
        const currentUserId = this.authService.user()?.id;

        if (article.user_id === currentUserId) {
          return true; // ✅ Propriétaire = accès autorisé
        } else {
          alert('🚫 Vous ne pouvez modifier que vos propres articles');
          this.router.navigate(['/articles', articleId]);
          return false; // ❌ Pas propriétaire = accès refusé
        }
      }),
      catchError(() => {
        alert('❌ Article introuvable');
        this.router.navigate(['/articles']);
        return of(false);
      })
    );
  }
}
