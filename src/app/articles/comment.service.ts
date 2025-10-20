import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CommentService {

  constructor(private http: HttpClient) {}

  // GET /api/comments?article_id=X
  getComments(articleId: number): Observable<any> {
    return this.http.get(`${environment.apiUrl}/comments?article_id=${articleId}`);
  }

  // POST /api/comments
  addComment(articleId: number, content: string, parentId: number | null = null): Observable<any> {
    return this.http.post(`${environment.apiUrl}/comments`, {
      content,
      article_id: articleId,
      parent_id: parentId
    });
  }

  // PUT /api/comments/{id}
  updateComment(commentId: number, content: string): Observable<any> {
    return this.http.put(`${environment.apiUrl}/comments/${commentId}`, { content });
  }

  // DELETE /api/comments/{id}
  deleteComment(commentId: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/comments/${commentId}`);
  }

  // POST /api/comments/{id}/like (si disponible)
  toggleLike(commentId: number): Observable<any> {
    return this.http.post(`${environment.apiUrl}/comments/${commentId}/like`, {});
  }
}