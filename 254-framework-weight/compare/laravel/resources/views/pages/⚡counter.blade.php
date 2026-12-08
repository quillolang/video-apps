<?php

use Livewire\Attributes\Title;
use Livewire\Component;

new #[Title('Counter')] class extends Component
{
    public $count = 0;

    public function increment()
    {
        $this->count++;
    }
};
?>

<div>
    <h1>Counter</h1>
    <p>Count: {{ $count }}</p>
    <button wire:click="increment">+1</button>
</div>
