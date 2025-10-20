import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { RegisterComponent } from './auth/register/register';
import { ArticleListComponent } from './articles/article-list/article-list';
import { ArticleDetailComponent } from './articles/article-detail/article-detail';
import { ArticleFormComponent } from './articles/article-form/article-form';
import { AuthGuard } from './guards/auth.guard';
import { ArticleOwnerGuard } from './guards/article-owner.guard';
export const routes: Routes = [
  { path: '', redirectTo: '/articles', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'articles', component: ArticleListComponent },
  { path: 'articles/:id', component: ArticleDetailComponent },
  { path: 'create', component: ArticleFormComponent, canActivate: [AuthGuard] },
  { path: 'edit/:id', component: ArticleFormComponent, canActivate: [AuthGuard, ArticleOwnerGuard] },
];
