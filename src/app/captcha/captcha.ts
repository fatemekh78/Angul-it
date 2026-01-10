import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CaptchaService } from './captcha.service';

// =============== TYPES & INTERFACES (OUTSIDE CLASS) ===============
type Question = {
  prompt: string;
  options: string[];
  correctIndex: number;
  correctAnswer?: string;
};

enum Stage2Difficulty {
  HARD = 0,
  MEDIUM = 1,
  EASY = 2
}

interface Stage2Config {
  length: number;
  blurAmount: number;
  skewAmount: number;
  rotateAmount: number;
  contrastAmount: number;
}

interface CaptchaState {
  currentStage: number;
  stage1Question: number;
  stage1Answer: string;
  selectedOptionIndex: number | null;
  isCorrectSelection: boolean | null;
  showError: boolean;
  stage2CaptchaText: string;
  stage2UserInput: string;
  stage2Level: number;
  stage2Attempts: number;
  currentAngle: number;
}

// =============== COMPONENT (ONLY ONE DECORATOR) ===============
@Component({
  selector: 'app-captcha',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './captcha.html',
  styleUrl: './captcha.css',
})
export class Captcha implements OnInit {
  // =============== GENERAL ===============
  currentStage = 0;
  showError = false;

  stages = [
    { id: 0, title: 'Stage 1: Choose the correct option' },
    { id: 1, title: 'Stage 2: Type the characters you see' },
    { id: 2, title: 'Stage 3: Rotate the image to the correct position' }
  ];

  // =============== STAGE 1 ===============
  stage1Question = 1;
  stage1Answer = '';
  currentQuestion!: Question;
  selectedOptionIndex: number | null = null;
  isCorrectSelection: boolean | null = null;

  stage1QuestionsQ1: Question[] = [
    { prompt: 'Which is an animal?', options: ['Car', 'Table', 'Apple', 'Dog'], correctIndex: 3 },
    { prompt: 'Which is an animal?', options: ['Phone', 'Chair', 'Cat', 'Lamp'], correctIndex: 2 },
    { prompt: 'Which is an animal?', options: ['Bike', 'Tree', 'Bird', 'Bottle'], correctIndex: 2 }
  ];

  stage1QuestionsQ2: Question[] = [
    { prompt: 'Which item is different from the others?', options: ['Cat', 'Dog', 'Hamster', 'Cow'], correctIndex: 3 },
    { prompt: 'Which item is different from the others?', options: ['Parrot', 'Eagle', 'Sparrow', 'Horse'], correctIndex: 3 },
    { prompt: 'Which item is different from the others?', options: ['Goldfish', 'Shark', 'Dolphin', 'Tiger'], correctIndex: 3 }
  ];

  stage1QuestionsQ3: Question[] = [
    { prompt: 'Which group belongs to the same category?', options: ['Cat, Dog, Banana', 'Apple, Banana, Orange', 'Car, Bus, Orange', 'Table, Chair, Phone'], correctIndex: 1 },
    { prompt: 'Which group belongs to the same category?', options: ['Car, Bus, Train', 'Cat, Tree, Dog', 'Pizza, Apple, Chair', 'Phone, Bottle, Bike'], correctIndex: 0 }
  ];

  // =============== STAGE 2 ===============
  stage2Level = Stage2Difficulty.HARD;
  stage2CaptchaText = '';
  stage2CorrectAnswer = '';
  stage2UserInput = '';
  stage2Attempts = 0;
  stage2DistortionStyle = '';

  stage2DifficultyConfig: Stage2Config[] = [
    { length: 8, blurAmount: 1.2, skewAmount: -15, rotateAmount: 8, contrastAmount: 1.4 },
    { length: 6, blurAmount: 0.8, skewAmount: -8, rotateAmount: 4, contrastAmount: 1.2 },
    { length: 5, blurAmount: 0.3, skewAmount: -3, rotateAmount: 2, contrastAmount: 1.1 }
  ];

  // =============== STAGE 3 ===============
  currentAngle = 0;
  targetAngle = 0;
  tolerance = 0;

  // =============== CONSTRUCTOR ===============
  constructor(private captchaService: CaptchaService) {}

  // =============== LIFECYCLE ===============
  ngOnInit(): void {
    const s3 = this.captchaService.getStage3Target();
    this.targetAngle = s3.targetAngle;
    this.tolerance = s3.tolerance;

    this.loadStateFromStorage();

    if (!localStorage.getItem('captchaState')) {
      this.pickRandomQ1();
      this.initializeStage2();
    }

    console.log('ngOnInit - stage2CaptchaText:', this.stage2CaptchaText);
  }

  // =============== HELPER METHODS ===============
  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  private generateRandomCaptcha(length: number): string {
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      result += characters[randomIndex];
    }
    return result;
  }

  private generateDistortionStyle(difficulty: Stage2Difficulty): string {
    const config = this.stage2DifficultyConfig[difficulty];
    return `transform: skew(${config.skewAmount}deg) rotate(${config.rotateAmount}deg); filter: blur(${config.blurAmount}px) contrast(${config.contrastAmount});`;
  }

  // =============== STAGE 1 METHODS ===============
  pickRandomQ1(): void {
    const i = Math.floor(Math.random() * this.stage1QuestionsQ1.length);
    this.currentQuestion = this.stage1QuestionsQ1[i];
  }

  pickRandomQ2(): void {
    const i = Math.floor(Math.random() * this.stage1QuestionsQ2.length);
    this.currentQuestion = this.stage1QuestionsQ2[i];
  }

  pickRandomQ3(): void {
    const i = Math.floor(Math.random() * this.stage1QuestionsQ3.length);
    this.currentQuestion = this.stage1QuestionsQ3[i];
  }

  checkStage1Answer(index: number): void {
    console.log('checkStage1Answer called with index:', index);
    
    this.selectedOptionIndex = index;
    this.isCorrectSelection = index === this.currentQuestion.correctIndex;

    if (!this.isCorrectSelection) {
      console.log('Incorrect answer');
      this.showError = true;
      this.saveStateToStorage();
      return;
    }

    console.log('Correct answer! stage1Question:', this.stage1Question);
    this.showError = false;

    if (this.stage1Question === 1) {
      console.log('Moving to Q2');
      this.stage1Question = 2;
      this.pickRandomQ2();
      this.stage1Answer = '';
      this.saveStateToStorage();
      return;
    }

    if (this.stage1Question === 2) {
      console.log('Moving to Q3');
      this.stage1Question = 3;
      this.pickRandomQ3();
      this.stage1Answer = '';
      this.saveStateToStorage();
      return;
    }

    if (this.stage1Question === 3) {
      console.log('Moving to Stage 2 - calling initializeStage2()');
      this.currentStage = 1;
      this.initializeStage2(Stage2Difficulty.HARD);
      console.log('After initializeStage2 - text:', this.stage2CaptchaText);
      this.saveStateToStorage();
      return;
    }
  }

  isStage1Valid(): boolean {
    return true;
  }

  // =============== STAGE 2 METHODS ===============
  private initializeStage2(difficulty: Stage2Difficulty = Stage2Difficulty.HARD): void {
    this.stage2Level = difficulty;
    const config = this.stage2DifficultyConfig[difficulty];
    const captchaText = this.generateRandomCaptcha(config.length);
    this.stage2CaptchaText = captchaText;
    this.stage2CorrectAnswer = captchaText;
    this.stage2UserInput = '';
    this.stage2Attempts = 0;
    this.stage2DistortionStyle = this.generateDistortionStyle(difficulty);

    console.log('Stage 2 initialized:');
    console.log('- Text:', this.stage2CaptchaText);
    console.log('- Difficulty:', difficulty);
    console.log('- Config:', config);
  }

  private progressToNextLevel(): boolean {
    if (this.stage2Level === Stage2Difficulty.EASY) {
      return true;
    }
    this.stage2Level++;
    this.initializeStage2(this.stage2Level);
    return false;
  }

  isStage2Valid(): boolean {
    const user = this.stage2UserInput.trim().toUpperCase();
    const target = this.stage2CorrectAnswer.toUpperCase();
    this.stage2Attempts++;

    if (user !== target) {
      this.showError = true;
      return false;
    }

    this.showError = false;
    const isCompleted = this.progressToNextLevel();
    return isCompleted;
  }

  // =============== STAGE 3 METHODS ===============
  rotateLeft(): void {
    this.currentAngle = (this.currentAngle - 15 + 360) % 360;
    this.saveStateToStorage();
  }

  rotateRight(): void {
    this.currentAngle = (this.currentAngle + 15) % 360;
    this.saveStateToStorage();
  }

  isStage3Valid(): boolean {
    const diff = Math.abs(this.currentAngle - this.targetAngle);
    const wrappedDiff = Math.min(diff, 360 - diff);
    return wrappedDiff <= this.tolerance;
  }

  // =============== VALIDATION & NAVIGATION ===============
  isCurrentStageValid(): boolean {
    if (this.currentStage === 0) return this.isStage1Valid();
    if (this.currentStage === 1) return this.isStage2Valid();
    if (this.currentStage === 2) return this.isStage3Valid();
    return true;
  }

  nextStage(): void {
    if (this.currentStage === 1) {
      const user = this.stage2UserInput.trim().toUpperCase();
      const target = this.stage2CorrectAnswer.toUpperCase();

      if (user !== target) {
        this.showError = true;
        this.saveStateToStorage();
        return;
      }

      this.showError = false;
      const isCompleted = this.progressToNextLevel();

      if (!isCompleted) {
        this.saveStateToStorage();
        return;
      }
    }

    if (this.currentStage < this.stages.length - 1) {
      this.currentStage++;
      
      if (this.currentStage === 1) {
        this.initializeStage2();
      }
      
      this.saveStateToStorage();
    }
  }

  prevStage(): void {
    if (this.currentStage > 0) {
      this.currentStage--;
      this.saveStateToStorage();
    }
  }

  // =============== STATE MANAGEMENT ===============
  private getState(): CaptchaState {
    return {
      currentStage: this.currentStage,
      stage1Question: this.stage1Question,
      stage1Answer: this.stage1Answer,
      selectedOptionIndex: this.selectedOptionIndex,
      isCorrectSelection: this.isCorrectSelection,
      showError: this.showError,
      stage2CaptchaText: this.stage2CaptchaText,
      stage2UserInput: this.stage2UserInput,
      stage2Level: this.stage2Level,
      stage2Attempts: this.stage2Attempts,
      currentAngle: this.currentAngle
    };
  }

  private applyState(state: CaptchaState): void {
    if (!state) return;
    this.currentStage = state.currentStage ?? 0;
    this.stage1Question = state.stage1Question ?? 1;
    this.stage1Answer = state.stage1Answer ?? '';
    this.selectedOptionIndex = state.selectedOptionIndex ?? null;
    this.isCorrectSelection = state.isCorrectSelection ?? null;
    this.showError = state.showError ?? false;
    this.stage2CaptchaText = state.stage2CaptchaText ?? '';
    this.stage2UserInput = state.stage2UserInput ?? '';
    this.stage2Level = state.stage2Level ?? Stage2Difficulty.HARD;
    this.stage2Attempts = state.stage2Attempts ?? 0;
    this.currentAngle = state.currentAngle ?? 0;

    if (this.stage1Question === 1) {
      this.pickRandomQ1();
    } else if (this.stage1Question === 2) {
      this.pickRandomQ2();
    } else if (this.stage1Question === 3) {
      this.pickRandomQ3();
    }

    if (this.stage2CaptchaText) {
      this.stage2DistortionStyle = this.generateDistortionStyle(this.stage2Level);
    }
  }

  private saveStateToStorage(): void {
    const state = this.getState();
    localStorage.setItem('captchaState', JSON.stringify(state));
  }

  private loadStateFromStorage(): void {
    const raw = localStorage.getItem('captchaState');
    if (!raw) return;
    try {
      const state = JSON.parse(raw) as CaptchaState;
      this.applyState(state);
    } catch (e) {
      console.error('Failed to restore captcha state:', e);
    }
  }
}
