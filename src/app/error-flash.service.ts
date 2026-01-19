import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ErrorFlashService {
  private errorMessageSubject = new BehaviorSubject<string>('');
  errorMessage$ = this.errorMessageSubject.asObservable();
  private clearTimeout: any;

  constructor(private ngZone: NgZone) {}

  showError(message: string): void {
    // Clear any existing timeout
    if (this.clearTimeout) {
      clearTimeout(this.clearTimeout);
    }
    
    // Show the error message
    this.errorMessageSubject.next(message);
    
    // Clear after exactly 2 seconds - run inside Angular zone for change detection
    this.clearTimeout = this.ngZone.runOutsideAngular(() => {
      return setTimeout(() => {
        this.ngZone.run(() => {
          this.errorMessageSubject.next('');
          this.clearTimeout = null;
        });
      }, 2000);
    });
  }

  clearError(): void {
    if (this.clearTimeout) {
      clearTimeout(this.clearTimeout);
      this.clearTimeout = null;
    }
    this.errorMessageSubject.next('');
  }
}

