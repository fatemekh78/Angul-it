import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CaptchaService {
  constructor() {}

  getStage1Question() {
    return {
      options: ['Dog', 'Bicycle', 'Apple'],
      correct: 'Bicycle'
    };
  }

  getStage2Captcha() {
    return 'A9B3Z'; // later you can randomize this
  }

  getStage3Target() {
    return {
      targetAngle: 90,
      tolerance: 10
    };
  }
}
