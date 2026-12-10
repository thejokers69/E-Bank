import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { AdminTemplateComponent } from './admin-template/admin-template.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { CustomersComponent } from './customers/customers.component';
import { AccountsComponent } from './accounts/accounts.component';
import { NewCustomerComponent } from './new-customer/new-customer.component';
import { CustomerAccountsComponent } from './customer-accounts/customer-accounts.component';
import { TransactionsHistoryComponent } from './transactions-history/transactions-history.component';
import { ChatbotComponent } from './chatbot/chatbot.component';
import { NotAuthorizedComponent } from './not-authorized/not-authorized.component';
import { AuthenticationGuard } from './guards/authentication.guard';
import { AuthorizationGuard } from './guards/authorization.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  {
    path: 'admin',
    component: AdminTemplateComponent,
    canActivate: [AuthenticationGuard],
    children: [
      { path: 'home', component: DashboardComponent, canActivate: [AuthorizationGuard], data: { role: 'ADMIN' } },
      { path: 'customers', component: CustomersComponent, canActivate: [AuthorizationGuard], data: { role: 'ADMIN' } },
      { path: 'accounts', component: AccountsComponent, canActivate: [AuthorizationGuard], data: { role: 'ADMIN' } },
      { path: 'new-customer', component: NewCustomerComponent, canActivate: [AuthorizationGuard], data: { role: 'ADMIN' } },
      { path: 'customer-accounts/:id', component: CustomerAccountsComponent, canActivate: [AuthorizationGuard], data: { role: 'ADMIN' } },
      { path: 'transactions', component: TransactionsHistoryComponent, canActivate: [AuthorizationGuard], data: { role: 'ADMIN' } },
      { path: 'chatbot', component: ChatbotComponent, canActivate: [AuthorizationGuard], data: { role: 'ADMIN' } },
      { path: 'notAuthorized', component: NotAuthorizedComponent, canActivate: [AuthorizationGuard], data: { role: 'ADMIN' } },
    ],
  },
  { path: 'home', component: DashboardComponent, canActivate: [AuthenticationGuard] },
  { path: '**', redirectTo: 'login' },
];
