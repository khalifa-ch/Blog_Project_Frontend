import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ArticleService {
  constructor(private http: HttpClient) {}

  // GET /api/articles (publique)
  getAll(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/articles`);
  }

  // GET /api/articles/{id} (publique)
  getById(id: number): Observable<any> {
    return this.http.get(`${environment.apiUrl}/articles/${id}`);
  }

  // POST /api/articles (avec auth)
  create(articleData: any): Observable<any> {
    return this.http.post(`${environment.apiUrl}/articles`, articleData);
  }

  // PUT /api/articles/{id} (avec auth)
  update(id: number, articleData: any): Observable<any> {
    return this.http.put(`${environment.apiUrl}/articles/${id}`, articleData);
  }

  // DELETE /api/articles/{id} (avec auth)
  delete(id: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/articles/${id}`);
  }
}
