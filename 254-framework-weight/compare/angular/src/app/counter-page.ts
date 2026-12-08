import { Component } from '@angular/core';
import { Counter } from './counter';

@Component({
  imports: [Counter],
  selector: 'app-counter-page',
  template: `
    <h1>Counter</h1>
    <app-counter />
  `,
})
export class CounterPage {}
