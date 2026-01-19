import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CaptchaService } from './captcha.service';
import { ErrorFlashService } from '../error-flash.service';

// =============== TYPES & INTERFACES (OUTSIDE CLASS) ===============
type Question = {
  prompt: string;
  options: string[];
  correctIndex: number;
  correctAnswer?: string;
  variants?: Array<{ options: string[]; correctIndex: number }>;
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
  stage1QuestionIndex: number;
  stage1Q1VariantIndex: number;
  stage1Q2VariantIndex: number;
  stage1Q3VariantIndex: number;
  currentQuestion: Question | null;
  stage1Answer: string;
  selectedOptionIndex: number | null;
  isCorrectSelection: boolean | null;
  stage2CaptchaText: string;
  stage2CorrectAnswer: string;
  stage2UserInput: string;
  stage2Level: number;
  stage2Attempts: number;
  stage2ErrorShownForCurrentAttempt: boolean;
  currentAngle: number;
  stage2Answer: string;
  selectedImageIds: number[];
  stage3CircleAngle: number;
  stage3QuestionCount: number;
  circlePosition: { top: string; right: string; bottom: string; left: string; transform?: string };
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

  stages = [
    { id: 0, title: 'Stage 1: Choose the correct option' },
    { id: 1, title: 'Stage 2: Type the characters you see' },
    { id: 2, title: 'Stage 3: Rotate the image to the correct position' }
  ];

  // =============== STAGE 1 ===============
  stage1Question = 1;
  stage1QuestionIndex = 0;
  stage1Q1VariantIndex = 0;
  stage1Q2VariantIndex = 0;
  stage1Q3VariantIndex = 0;
  stage1Answer = '';
  currentQuestion!: Question;
  selectedOptionIndex: number | null = null;
  isCorrectSelection: boolean | null = null;

  // Stage 1 Questions with 3 different answer sets for each
  stage1QuestionsQ1: Question[] = [
    { 
      prompt: 'Which is an animal?', 
      options: ['Car', 'Table', 'Apple', 'Dog'], 
      correctIndex: 3,
      variants: [
        { options: ['Car', 'Table', 'Apple', 'Dog'], correctIndex: 3 },
        { options: ['Cat', 'Bicycle', 'Spoon', 'Computer'], correctIndex: 0 },
        { options: ['Elephant', 'House', 'Cup', 'Street'], correctIndex: 0 }
      ]
    },
    { 
      prompt: 'Which is an animal?', 
      options: ['Phone', 'Chair', 'Cat', 'Lamp'], 
      correctIndex: 2,
      variants: [
        { options: ['Phone', 'Chair', 'Cat', 'Lamp'], correctIndex: 2 },
        { options: ['Lion', 'Clock', 'Notebook', 'Mirror'], correctIndex: 0 },
        { options: ['Keyboard', 'Television', 'Penguin', 'Door'], correctIndex: 2 }
      ]
    },
    { 
      prompt: 'Which is an animal?', 
      options: ['Bike', 'Tree', 'Bird', 'Bottle'], 
      correctIndex: 2,
      variants: [
        { options: ['Bike', 'Tree', 'Bird', 'Bottle'], correctIndex: 2 },
        { options: ['Fish', 'Stone', 'Cloud', 'Window'], correctIndex: 0 },
        { options: ['Shoe', 'Plate', 'Horse', 'Book'], correctIndex: 2 }
      ]
    }
  ];

  stage1QuestionsQ2: Question[] = [
    { 
      prompt: 'Which item is different from the others?', 
      options: ['Cat', 'Dog', 'Hamster', 'Cow'], 
      correctIndex: 3,
      variants: [
        { options: ['Cat', 'Dog', 'Hamster', 'Cow'], correctIndex: 3 },
        { options: ['Bear', 'Wolf', 'Sheep', 'Table'], correctIndex: 3 },
        { options: ['Desk', 'Lion', 'Tiger', 'Leopard'], correctIndex: 0 }
      ]
    },
    { 
      prompt: 'Which item is different from the others?', 
      options: ['Parrot', 'Eagle', 'Sparrow', 'Horse'], 
      correctIndex: 3,
      variants: [
        { options: ['Parrot', 'Eagle', 'Sparrow', 'Horse'], correctIndex: 3 },
        { options: ['Crow', 'Owl', 'Peacock', 'Bicycle'], correctIndex: 3 },
        { options: ['Sofa', 'Hawk', 'Robin', 'Dove'], correctIndex: 0 }
      ]
    },
    { 
      prompt: 'Which item is different from the others?', 
      options: ['Goldfish', 'Shark', 'Dolphin', 'Tiger'], 
      correctIndex: 3,
      variants: [
        { options: ['Goldfish', 'Shark', 'Dolphin', 'Tiger'], correctIndex: 3 },
        { options: ['Tuna', 'Salmon', 'Whale', 'Mountain'], correctIndex: 3 },
        { options: ['Pencil', 'Octopus', 'Squid', 'Starfish'], correctIndex: 0 }
      ]
    }
  ];

  stage1QuestionsQ3: Question[] = [
    { 
      prompt: 'Which group belongs to the same category?', 
      options: ['Cat, Dog, Banana', 'Apple, Banana, Orange', 'Car, Bus, Orange', 'Table, Chair, Phone'], 
      correctIndex: 1,
      variants: [
        { options: ['Cat, Dog, Banana', 'Apple, Banana, Orange', 'Car, Bus, Orange', 'Table, Chair, Phone'], correctIndex: 1 },
        { options: ['Rice, Wheat, Desk', 'Pencil, Pen, Marker', 'Lion, Tiger, Cup', 'Book, Table, Street'], correctIndex: 1 },
        { options: ['Red, Blue, Green', 'Mango, Apple, Grape', 'House, Car, Phone', 'Cold, Hot, Small'], correctIndex: 1 }
      ]
    },
    { 
      prompt: 'Which group belongs to the same category?', 
      options: ['Car, Bus, Train', 'Cat, Tree, Dog', 'Pizza, Apple, Chair', 'Phone, Bottle, Bike'], 
      correctIndex: 0,
      variants: [
        { options: ['Car, Bus, Train', 'Cat, Tree, Dog', 'Pizza, Apple, Chair', 'Phone, Bottle, Bike'], correctIndex: 0 },
        { options: ['Rose, Lily, Sunflower', 'Clock, Table, Pencil', 'Fish, Lion, Car', 'House, Street, Window'], correctIndex: 0 },
        { options: ['Desk, Pen, Cup', 'Truck, Airplane, Bicycle', 'Tiger, Apple, Spoon', 'Rain, Wind, Desk'], correctIndex: 1 }
      ]
    }
  ];

  // =============== STAGE 2 ===============
  stage2Level = Stage2Difficulty.HARD;
  stage2CaptchaText = '';
  stage2CorrectAnswer = '';
  stage2UserInput = '';
  stage2Attempts = 0;
  stage2DistortionStyle = '';
  stage2Answer = '';
  stage2ErrorShownForCurrentAttempt = false;

  stage2DifficultyConfig: Stage2Config[] = [
    { length: 8, blurAmount: 1.2, skewAmount: -15, rotateAmount: 8, contrastAmount: 1.4 },
    { length: 6, blurAmount: 0.8, skewAmount: -8, rotateAmount: 4, contrastAmount: 1.2 },
    { length: 5, blurAmount: 0.3, skewAmount: -3, rotateAmount: 2, contrastAmount: 1.1 }
  ];

  // =============== STAGE 3 ===============
  currentAngle = 0;
  targetAngle = 0;
  tolerance = 15; // 15 degrees tolerance
  circlePositions = [
    { angle: 0, top: '70px', right: 'auto', bottom: 'auto', left: '50%', transform: 'translateX(-50%)' },     // top
    { angle: 45, top: '95px', right: '95px', bottom: 'auto', left: 'auto' },    // top-right
    { angle: 90, top: '50%', right: '70px', bottom: 'auto', left: 'auto', transform: 'translateY(-50%)' },    // right
    { angle: 135, top: 'auto', right: '95px', bottom: '95px', left: 'auto' },  // bottom-right
    { angle: 180, top: 'auto', right: 'auto', bottom: '70px', left: '50%', transform: 'translateX(-50%)' },   // bottom
    { angle: 225, top: 'auto', right: 'auto', bottom: '95px', left: '95px' },  // bottom-left
    { angle: 270, top: '50%', right: 'auto', bottom: 'auto', left: '70px', transform: 'translateY(-50%)' },   // left
    { angle: 315, top: '95px', right: 'auto', bottom: 'auto', left: '95px' }    // top-left
  ];
  stage3CircleAngle = 0;
  circlePosition = { top: '30px', right: 'auto', bottom: 'auto', left: '50%', transform: 'translateX(-50%)' };
  stage3QuestionCount = 0;
  stage3MaxQuestions = 2;

  imageOptions = [
    { id: 1, src: 'https://via.placeholder.com/150?text=Car', alt: 'Car' },
    { id: 2, src: 'https://via.placeholder.com/150?text=Cat', alt: 'Cat' },
    { id: 3, src: 'https://via.placeholder.com/150?text=Bicycle', alt: 'Bicycle' },
    { id: 4, src: 'https://via.placeholder.com/150?text=Dog', alt: 'Dog' },
    { id: 5, src: 'https://via.placeholder.com/150?text=Truck', alt: 'Truck' },
    { id: 6, src: 'https://via.placeholder.com/150?text=House', alt: 'House' }
  ];
  selectedImageIds: number[] = [];

  // =============== CONSTRUCTOR ===============
  constructor(
    private captchaService: CaptchaService, 
    private router: Router,
    private errorFlashService: ErrorFlashService
  ) {}

  // =============== LIFECYCLE ===============
  ngOnInit(): void {
    this.loadStateFromStorage();

    if (!localStorage.getItem('captchaState')) {
      // Pick all variant indices at the start - they will never change
      this.stage1Q1VariantIndex = Math.floor(Math.random() * 3);
      this.stage1Q2VariantIndex = Math.floor(Math.random() * 3);
      this.stage1Q3VariantIndex = Math.floor(Math.random() * 3);
      
      this.pickRandomQ1();
      this.initializeStage2();
      this.initializeStage3();
    }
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
    this.stage1QuestionIndex = i;
    this.currentQuestion = { ...this.stage1QuestionsQ1[i] };
    // Apply the selected variant
    if (this.currentQuestion.variants && this.stage1Q1VariantIndex < this.currentQuestion.variants.length) {
      this.currentQuestion.options = this.currentQuestion.variants[this.stage1Q1VariantIndex].options;
      this.currentQuestion.correctIndex = this.currentQuestion.variants[this.stage1Q1VariantIndex].correctIndex;
    }
  }

  pickRandomQ2(): void {
    const i = Math.floor(Math.random() * this.stage1QuestionsQ2.length);
    this.stage1QuestionIndex = i;
    this.currentQuestion = { ...this.stage1QuestionsQ2[i] };
    // Apply the selected variant
    if (this.currentQuestion.variants && this.stage1Q2VariantIndex < this.currentQuestion.variants.length) {
      this.currentQuestion.options = this.currentQuestion.variants[this.stage1Q2VariantIndex].options;
      this.currentQuestion.correctIndex = this.currentQuestion.variants[this.stage1Q2VariantIndex].correctIndex;
    }
  }

  pickRandomQ3(): void {
    const i = Math.floor(Math.random() * this.stage1QuestionsQ3.length);
    this.stage1QuestionIndex = i;
    this.currentQuestion = { ...this.stage1QuestionsQ3[i] };
    // Apply the selected variant
    if (this.currentQuestion.variants && this.stage1Q3VariantIndex < this.currentQuestion.variants.length) {
      this.currentQuestion.options = this.currentQuestion.variants[this.stage1Q3VariantIndex].options;
      this.currentQuestion.correctIndex = this.currentQuestion.variants[this.stage1Q3VariantIndex].correctIndex;
    }
  }

  private restoreQuestionFromIndex(): void {
    if (this.stage1Question === 1) {
      this.currentQuestion = { ...this.stage1QuestionsQ1[this.stage1QuestionIndex] };
      if (this.currentQuestion.variants && this.stage1Q1VariantIndex < this.currentQuestion.variants.length) {
        this.currentQuestion.options = this.currentQuestion.variants[this.stage1Q1VariantIndex].options;
        this.currentQuestion.correctIndex = this.currentQuestion.variants[this.stage1Q1VariantIndex].correctIndex;
      }
    } else if (this.stage1Question === 2) {
      this.currentQuestion = { ...this.stage1QuestionsQ2[this.stage1QuestionIndex] };
      if (this.currentQuestion.variants && this.stage1Q2VariantIndex < this.currentQuestion.variants.length) {
        this.currentQuestion.options = this.currentQuestion.variants[this.stage1Q2VariantIndex].options;
        this.currentQuestion.correctIndex = this.currentQuestion.variants[this.stage1Q2VariantIndex].correctIndex;
      }
    } else if (this.stage1Question === 3) {
      this.currentQuestion = { ...this.stage1QuestionsQ3[this.stage1QuestionIndex] };
      if (this.currentQuestion.variants && this.stage1Q3VariantIndex < this.currentQuestion.variants.length) {
        this.currentQuestion.options = this.currentQuestion.variants[this.stage1Q3VariantIndex].options;
        this.currentQuestion.correctIndex = this.currentQuestion.variants[this.stage1Q3VariantIndex].correctIndex;
      }
    }
  }

  checkStage1Answer(index: number): void {
    this.selectedOptionIndex = index;
    // Ensure we compare numbers, converting if necessary
    const selectedIndex = typeof index === 'string' ? parseInt(index, 10) : index;
    this.isCorrectSelection = selectedIndex === this.currentQuestion.correctIndex;

    this.saveStateToStorage();
  }

  isStage1Valid(): boolean {
    return this.isCorrectSelection === true;
  }

  private showError(message: string): void {
    this.errorFlashService.showError(message);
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
    this.stage2ErrorShownForCurrentAttempt = false;
    this.stage2DistortionStyle = this.generateDistortionStyle(difficulty);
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
      return false;
    }

    const isCompleted = this.progressToNextLevel();
    return isCompleted;
  }

  // =============== STAGE 3 METHODS ===============
  private initializeStage3(): void {
    this.stage3QuestionCount = 0;
    this.generateStage3Challenge();
  }

  private generateStage3Challenge(): void {
    // Pick a random circle position (angle)
    const randomIndex = Math.floor(Math.random() * this.circlePositions.length);
    const selectedPosition = this.circlePositions[randomIndex];
    this.stage3CircleAngle = selectedPosition.angle;
    this.circlePosition = {
      top: selectedPosition.top,
      right: selectedPosition.right,
      bottom: selectedPosition.bottom,
      left: selectedPosition.left,
      transform: selectedPosition.transform || ''
    };
    this.currentAngle = 0; // Reset finger to top
    this.stage3QuestionCount++;
  }

  rotateLeft(): void {
    this.currentAngle = (this.currentAngle - 15 + 360) % 360;
    this.saveStateToStorage();
  }

  rotateRight(): void {
    this.currentAngle = (this.currentAngle + 15) % 360;
    this.saveStateToStorage();
  }

  isStage3Valid(): boolean {
    const diff = Math.abs(this.currentAngle - this.stage3CircleAngle);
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
    // Stage 1: Validate logic question answer
    if (this.currentStage === 0) {
      if (this.isCorrectSelection !== true) {
        this.showError('Wrong answer, try again!');
        this.saveStateToStorage();
        return;
      }
      
      // Answer is correct, move to next question or next stage
      if (this.stage1Question === 1) {
        this.stage1Question = 2;
        this.pickRandomQ2();
        this.stage1Answer = '';
        this.selectedOptionIndex = null;
        this.isCorrectSelection = null;
        this.saveStateToStorage();
        return;
      }

      if (this.stage1Question === 2) {
        this.stage1Question = 3;
        this.pickRandomQ3();
        this.stage1Answer = '';
        this.selectedOptionIndex = null;
        this.isCorrectSelection = null;
        this.saveStateToStorage();
        return;
      }

      if (this.stage1Question === 3) {
        this.currentStage = 1;
        this.initializeStage2(Stage2Difficulty.HARD);
        this.saveStateToStorage();
        return;
      }
    }

    // Stage 2: Validate CAPTCHA text input
    if (this.currentStage === 1) {
      // Reset error flag for this new validation attempt
      this.stage2ErrorShownForCurrentAttempt = false;
      
      const user = this.stage2UserInput.trim().toUpperCase();
      const target = this.stage2CorrectAnswer.toUpperCase();
      this.stage2Attempts++;

      if (user !== target) {
        // Only show error once per attempt
        if (!this.stage2ErrorShownForCurrentAttempt) {
          this.showError('Wrong answer, try again!');
          this.stage2ErrorShownForCurrentAttempt = true;
        }
        this.saveStateToStorage();
        return;
      }

      // Correct answer - reset error flag for next attempt
      this.stage2ErrorShownForCurrentAttempt = false;
      const isCompleted = this.progressToNextLevel();

      if (!isCompleted) {
        this.saveStateToStorage();
        return;
      }
    }

    // Stage 3: Validate finger pointing
    if (this.currentStage === 2) {
      if (!this.isStage3Valid()) {
        this.showError('Not quite right, try again!');
        this.saveStateToStorage();
        return;
      }

      // Check if we need more challenges
      if (this.stage3QuestionCount < this.stage3MaxQuestions) {
        this.generateStage3Challenge();
        this.saveStateToStorage();
        return;
      }

      // Both questions passed, stage 3 is complete
    }

    // Check if we're on the last stage
    if (this.currentStage === this.stages.length - 1) {
      // Clear localStorage and navigate to result page
      localStorage.removeItem('captchaState');
      this.router.navigate(['/result']);
      return;
    }

    // Move to next stage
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
      stage1QuestionIndex: this.stage1QuestionIndex,
      stage1Q1VariantIndex: this.stage1Q1VariantIndex,
      stage1Q2VariantIndex: this.stage1Q2VariantIndex,
      stage1Q3VariantIndex: this.stage1Q3VariantIndex,
      currentQuestion: this.currentQuestion,
      stage1Answer: this.stage1Answer,
      selectedOptionIndex: this.selectedOptionIndex,
      isCorrectSelection: this.isCorrectSelection,
      stage2CaptchaText: this.stage2CaptchaText,
      stage2CorrectAnswer: this.stage2CorrectAnswer,
      stage2UserInput: this.stage2UserInput,
      stage2Level: this.stage2Level,
      stage2Attempts: this.stage2Attempts,
      stage2ErrorShownForCurrentAttempt: this.stage2ErrorShownForCurrentAttempt,
      currentAngle: this.currentAngle,
      stage2Answer: this.stage2Answer,
      selectedImageIds: this.selectedImageIds,
      stage3CircleAngle: this.stage3CircleAngle,
      stage3QuestionCount: this.stage3QuestionCount,
      circlePosition: this.circlePosition
    };
  }

  private applyState(state: CaptchaState): void {
    if (!state) return;
    this.currentStage = state.currentStage ?? 0;
    this.stage1Question = state.stage1Question ?? 1;
    this.stage1QuestionIndex = state.stage1QuestionIndex ?? 0;
    this.stage1Q1VariantIndex = state.stage1Q1VariantIndex ?? 0;
    this.stage1Q2VariantIndex = state.stage1Q2VariantIndex ?? 0;
    this.stage1Q3VariantIndex = state.stage1Q3VariantIndex ?? 0;
    this.stage1Answer = state.stage1Answer ?? '';
    this.selectedOptionIndex = state.selectedOptionIndex ?? null;
    this.isCorrectSelection = state.isCorrectSelection ?? null;
    this.stage2CaptchaText = state.stage2CaptchaText ?? '';
    this.stage2CorrectAnswer = state.stage2CorrectAnswer ?? '';
    this.stage2UserInput = state.stage2UserInput ?? '';
    this.stage2Level = state.stage2Level ?? Stage2Difficulty.HARD;
    this.stage2Answer = state.stage2Answer ?? '';
    this.selectedImageIds = state.selectedImageIds ?? [];
    this.stage2Attempts = state.stage2Attempts ?? 0;
    this.stage2ErrorShownForCurrentAttempt = state.stage2ErrorShownForCurrentAttempt ?? false;
    this.currentAngle = state.currentAngle ?? 0;
    this.stage3CircleAngle = state.stage3CircleAngle ?? 0;
    this.stage3QuestionCount = state.stage3QuestionCount ?? 0;
    this.circlePosition = state.circlePosition ? { ...state.circlePosition, transform: state.circlePosition.transform || '' } : { top: '30px', right: 'auto', bottom: 'auto', left: '50%', transform: 'translateX(-50%)' };

    // Restore the exact same question from saved state
    if (state.currentQuestion) {
      this.currentQuestion = state.currentQuestion;
    } else {
      // Fallback if question wasn't saved (for backward compatibility)
      this.restoreQuestionFromIndex();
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
