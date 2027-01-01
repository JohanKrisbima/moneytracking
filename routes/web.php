<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\TransferController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\WalletController;
use App\Http\Controllers\MonthlyIncomeController;
use App\Http\Controllers\PushSubscriptionController;
use App\Http\Controllers\CronPushController;
use App\Http\Controllers\Auth\ForgotPasswordController;

Route::get('/', function () {
    return Inertia::render('welcome');
});

Route::get('/cron/push-notifications', [CronPushController::class, 'handle'])
    ->name('cron.push');


Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'create'])
        ->name('login');

    Route::post('/login', [LoginController::class, 'store'])
        ->name('login.store');

    Route::get('/register', [RegisterController::class, 'create'])
        ->name('register');

    Route::post('/register', [RegisterController::class, 'store'])
        ->name('register.store');

    Route::get('/forgot-password', [ForgotPasswordController::class, 'create'])
        ->name('password.request');

    Route::post('/forgot-password/send-code', [ForgotPasswordController::class, 'sendCode'])
        ->middleware('throttle:5,1')
        ->name('password.email');

    Route::post('/forgot-password/reset', [ForgotPasswordController::class, 'reset'])
        ->middleware('throttle:10,1')
        ->name('password.update');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [LoginController::class, 'destroy'])
        ->name('logout');

    Route::get('/dashboard', [DashboardController::class, 'index'])
    ->name('dashboard');

    Route::put('/profile', [ProfileController::class, 'update'])
        ->name('profile.update');

    Route::post('/push/subscribe', [PushSubscriptionController::class, 'store'])
        ->name('push.subscribe');

    Route::delete('/push/subscribe', [PushSubscriptionController::class, 'destroy'])
        ->name('push.unsubscribe');
});


Route::middleware('auth')->group(function () {
    Route::resource('wallets', WalletController::class)
        ->only([
            'index',
            'store',
            'update',
            'destroy',
        ]);
    
    Route::resource('categories', CategoryController::class)
        ->only(['index', 'store', 'update', 'destroy']);

    Route::resource('transactions', TransactionController::class)
        ->only(['index', 'store', 'update', 'destroy']);

    Route::resource('transfers', TransferController::class)
        ->only(['index', 'store', 'update', 'destroy']);
    
    Route::get('/reports', [ReportController::class, 'index'])
    ->name('reports.index');

    Route::get('/reports/export', [ReportController::class, 'export'])
    ->name('reports.export');

    Route::resource('monthly-incomes', MonthlyIncomeController::class)
    ->only(['index', 'store', 'update', 'destroy']);
});
