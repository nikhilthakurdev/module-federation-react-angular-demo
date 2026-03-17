import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',          // HTML tag name: <app-login></app-login>
  standalone: true,                // Angular 17+ standalone (no NgModule needed!)
  imports: [CommonModule, FormsModule], // Modules this component needs
  template: `
    <!-- Your login form HTML goes here -->
    <!-- Use Angular syntax: [(ngModel)]="username" for two-way binding -->
    <!-- Use (click)="onLogin()" for button click -->
  `,
  styles: [`
    /* Your component styles go here */
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  message = '';
  isLoggedIn = false;

  onLogin() {
    // Simple demo logic:
    // If username is "admin" and password is "password", show success
    // Otherwise show error
  }
}