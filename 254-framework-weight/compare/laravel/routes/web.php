<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'hello');

Route::livewire('/counter', 'pages::counter');
