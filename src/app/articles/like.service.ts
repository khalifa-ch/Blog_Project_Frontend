import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LikeService {

  constructor(private http: HttpClient) {}

  // POST /api/likes (toggle like/unlike)
  toggleLike(likeableId: number, likeableType: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/likes`, {
      likeable_id: likeableId,
      likeable_type: likeableType  // 'Article' ou 'Comment'
    });
  }

  // GET /api/likes?likeable_id=X&likeable_type=Y
  getLikes(likeableId: number, likeableType: string): Observable<any> {
    return this.http.get(`${environment.apiUrl}/likes`, {
      params: {
        likeable_id: likeableId.toString(),
        likeable_type: likeableType
      }
    });
  }

  // DELETE /api/likes (retirer un like spécifique)
  removeLike(likeableId: number, likeableType: string): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/likes`, {
      body: {
        likeable_id: likeableId,
        likeable_type: likeableType
      }
    });
  }
}