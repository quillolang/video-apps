import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: `
    <div>
      <p>Count: {{ count() }}</p>
      <button (click)="increment()">+1</button>
    </div>
  `,
})
export class Counter {
  protected readonly count = signal(0);

  protected increment() {
    this.count.update((n) => n + 1);
  }
}
