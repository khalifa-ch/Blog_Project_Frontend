import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { Auth } from '../auth/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private authService: Auth,
    private router: Router
  ) {}  

  canActivate(): boolean {
    if (this.authService.isLoggedIn()) {
      return true; // ✅ Connecté = accès autorisé
    } else {
      alert('🔐 Vous devez être connecté pour accéder à cette page');
      this.router.navigate(['/login']);
      return false; // ❌ Pas connecté = redirection login
    }
  }
}