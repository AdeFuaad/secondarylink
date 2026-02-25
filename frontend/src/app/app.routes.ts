import { Routes } from '@angular/router';
import { IndexComponent } from './pages/index/index.component';
import { AdminTableComponent } from './pages/admin-table/admin-table.component';
import { FundDetailComponent } from './pages/fund-detail/fund-detail.component';
import { FundEditComponent } from './pages/fund-edit/fund-edit.component';

export const routes: Routes = [
  { path: '', component: IndexComponent },
  { path: 'index', component: IndexComponent },
  { path: 'admin', component: AdminTableComponent },
  { path: 'fund/:id', component: FundDetailComponent },
  { path: 'admin/edit/:id', component: FundEditComponent },
  { path: '**', redirectTo: 'index' },
];
