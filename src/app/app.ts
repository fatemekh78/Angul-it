import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ErrorFlashService } from './error-flash.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('angul-it');
  errorMessage = '';

  constructor(private errorFlashService: ErrorFlashService) {}

  ngOnInit(): void {
    this.errorFlashService.errorMessage$.subscribe(message => {
      console.log('Error message received:', message);
      this.errorMessage = message;
    });
  }
}
