import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-captcha',
  standalone: true,             
  imports: [FormsModule], 
  templateUrl: './captcha.html',
  styleUrl: './captcha.css',
})
export class Captcha {
  currentStage = 0;

  stages = [
    { id: 0, title: 'Stage 1: Simple  math question' },
    { id: 1, title: 'Stage 2: which one is an animal' },
    { id: 2, title: 'Stage 3: Select all images that contain a  a bicycle' }
  ];

  stage1Answer = '';  


isStage1Valid(): boolean {
  return this.stage1Answer.trim() === '5';
}

stage2Answer = '';  // will store selected option

stage2Options = ['Cat', 'Dog', 'Car'];  // possible answers
correctStage2Answer = 'Cat';

isStage2Valid(): boolean {
  return this.stage2Answer === this.correctStage2Answer;
}

isCurrentStageValid(): boolean {
  if (this.currentStage === 0) return this.isStage1Valid();
  if (this.currentStage === 1) return this.isStage2Valid();
  if (this.currentStage === 2) return this.isImageMultiStageValid();
  return true;
}

// for the multi-image stage
selectedImageIds: string[] = [];

imageOptions = [
  { id: 'img1', src: 'assets/car1.jpg', alt: 'Car in street', hasTarget: true },   // car
  { id: 'img2', src: 'assets/dog.jpg', alt: 'Dog', hasTarget: false },            // no car/bike
  { id: 'img3', src: 'assets/bike1.jpg', alt: 'Bicycle', hasTarget: true },       // bicycle
  { id: 'img4', src: 'assets/tree.jpg', alt: 'Tree', hasTarget: false }           // no car/bike
];

toggleImageSelection(id: string) {
  const index = this.selectedImageIds.indexOf(id);
  if (index === -1) {
    // not selected yet → add
    this.selectedImageIds.push(id);
  } else {
    // already selected → remove
    this.selectedImageIds.splice(index, 1);
  }
}

isImageMultiStageValid(): boolean {
  // All target images
  const targetIds = this.imageOptions
    .filter(img => img.hasTarget)
    .map(img => img.id);

  // All non-target images
  const nonTargetIds = this.imageOptions
    .filter(img => !img.hasTarget)
    .map(img => img.id);

  // Condition 1: every target id is included in selectedImageIds
  const allTargetsSelected = targetIds.every(id =>
    this.selectedImageIds.includes(id)
  );

  // Condition 2: no non-target is selected
  const noWrongSelected = nonTargetIds.every(id =>
    !this.selectedImageIds.includes(id)
  );

  return allTargetsSelected && noWrongSelected;
}

  nextStage() {
  if (this.currentStage < this.stages.length - 1) {
    this.currentStage++;
  }
}

prevStage() {
  if (this.currentStage > 0) {
    this.currentStage--;
  }
}

private getState() {
  return {
    currentStage: this.currentStage,
    stage1Answer: this.stage1Answer,
    stage2Answer: this.stage2Answer,
    selectedImageIds: this.selectedImageIds
  };
}
private applyState(state: any) {
  if (!state) return;

  this.currentStage = state.currentStage ?? 0;
  this.stage1Answer = state.stage1Answer ?? '';
  this.stage2Answer = state.stage2Answer ?? '';
  this.selectedImageIds = state.selectedImageIds ?? [];
}
private saveStateToStorage() {
  const state = this.getState();
  localStorage.setItem('captchaState', JSON.stringify(state));
}

private loadStateFromStorage() {
  const raw = localStorage.getItem('captchaState');
  if (!raw) return;

  try {
    const state = JSON.parse(raw);
    this.applyState(state);
  } catch {
    // if parsing fails, ignore and start fresh
  }
}
constructor() {
  this.loadStateFromStorage();
}
}