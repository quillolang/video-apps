import { Routes } from '@angular/router';
import { Home } from './home';
import { CounterPage } from './counter-page';

export const routes: Routes = [
  { path: '', component: Home, title: 'Hello' },
  { path: 'counter', component: CounterPage, title: 'Counter' },
];
