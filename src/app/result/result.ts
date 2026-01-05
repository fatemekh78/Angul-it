import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-result',
  standalone: true,
  imports: [],
  templateUrl: './result.html',
  styleUrl: './result.css',
})
export class Result {
  constructor(private router: Router) {}

  restartCaptcha() {
    localStorage.removeItem('captchaState');
    this.router.navigate(['/captcha']);
  }
}
