# Angul-It: Multi-Stage CAPTCHA Verification System

A modern, user-friendly CAPTCHA verification system built with Angular 21, featuring three diverse challenge stages to prevent automated access while maintaining excellent user experience.

## 🎯 Overview

Angul-It is a progressive CAPTCHA system that challenges users across three different problem-solving domains:

1. **Stage 1: Logic Questions** - Users answer randomized logic-based questions with multiple choice options
2. **Stage 2: Text CAPTCHA** - Users recognize and transcribe distorted text with three difficulty levels
3. **Stage 3: Image Rotation** - Users identify and click circular pointer positions in response to directional cues

The system includes persistent state management via localStorage, so users can resume their progress even after page refreshes.

## ✨ Features

- ✅ **Three-Stage CAPTCHA System** - Diverse challenge types prevent pattern-based bypassing
- ✅ **Progressive Difficulty** - Stage 2 automatically adjusts difficulty based on performance (HARD → MEDIUM → EASY)
- ✅ **Multiple Challenge Variants** - Stage 1 has 3 unique question variants per session
- ✅ **State Persistence** - Complete session state saved to localStorage; resume anytime
- ✅ **Auto-Clearing Error Messages** - User-friendly error feedback with 2-second auto-hide
- ✅ **Responsive Design** - Works seamlessly on desktop and mobile devices
- ✅ **Angular Standalone Components** - Modern Angular 21 architecture with FormsModule
- ✅ **Smooth Animations** - CSS animations for error display, transitions between stages

## 📋 Prerequisites

- **Node.js** v20.0.0 or higher (required for npm)
- **npm** v11.6.1 or compatible version
- Modern web browser (Chrome, Firefox, Safari, Edge)

## 🚀 Getting Started

### 1. Installation

Clone or download the project, then install dependencies:

```bash
cd Angul-it
npm install
```

### 2. Running the Development Server

Start the development server with hot-reload enabled:

```bash
npm start
```

Or alternatively:

```bash
ng serve
```

The application will automatically reload whenever you modify source files.

Open your browser and navigate to:
```
http://localhost:4200/
```

### 3. Building for Production

To create a production-optimized build:

```bash
npm run build
```

Build artifacts will be stored in the `dist/` directory. The production build is optimized for performance and minimal bundle size.

### 4. Running Tests

Execute unit tests with Vitest:

```bash
npm test
```

Or:

```bash
ng test
```

## 📁 Project Structure

```
src/
├── app/
│   ├── captcha/                    # Main CAPTCHA challenge component
│   │   ├── captcha.ts              # Component logic (3 stages)
│   │   ├── captcha.html            # Template (questions, inputs, interactions)
│   │   ├── captcha.css             # Styling (animations, responsive design)
│   │   ├── captcha.service.ts       # Challenge data and configuration
│   │   └── captcha.spec.ts          # Unit tests
│   │
│   ├── home/                        # Landing page component
│   │   ├── home.ts                  # Component logic
│   │   ├── home.html                # Welcome page template
│   │   └── home.css                 # Styling
│   │
│   ├── result/                      # Results/completion page
│   │   ├── result.ts                # Component logic
│   │   ├── result.html              # Completion summary template
│   │   └── result.css               # Styling
│   │
│   ├── error-flash.service.ts       # Error message management service
│   ├── app.ts                       # Root component
│   ├── app.html                     # App template with router outlet
│   ├── app.routes.ts                # Route configuration
│   ├── app.config.ts                # App configuration
│   ├── app.css                      # Global styles
│   └── app.spec.ts                  # App unit tests
│
├── index.html                       # HTML entry point
├── main.ts                          # Bootstrap application
├── styles.css                       # Global stylesheets
└── ...
```

## 🔄 How It Works

### Navigation Flow

1. **Home** → User starts at welcome page
2. **Captcha Stage 1** → Logic questions (correct answer required to proceed)
3. **Captcha Stage 2** → Text CAPTCHA (distorted text challenge, 3 difficulty levels)
4. **Captcha Stage 3** → Image rotation (pointer position identification)
5. **Results** → Completion confirmation page

### Stage Details

#### Stage 1: Logic Questions
- 3 randomly selected questions from variant pool
- Each question has multiple choice options
- User must select correct answer to click "Next"
- Error: "Wrong answer, try again!" displays on incorrect submission

#### Stage 2: Text CAPTCHA
- Distorted, rotated text in an image
- Three automatic difficulty adjustments:
  - HARD (8 characters) - Initially presented
  - MEDIUM (6 characters) - If user fails HARD twice
  - EASY (5 characters) - If user fails all attempts at higher difficulty
- User types recognized text into input field
- Case-insensitive comparison
- Error message guides user if text is incorrect

#### Stage 3: Image Rotation
- Circular pointer with 8 possible directions
- User must click correct position based on verbal instruction
- Two challenges required to complete
- Prevents single lucky guess

### State Management

Complete session state is automatically saved to browser localStorage:
- Current stage and progress
- Selected answers
- Answer correctness
- Challenge variant assignments
- Completion status

Users can refresh the page or close/reopen browser—their progress persists until they complete all stages.

## 🎨 Styling & UX

- **Gradient backgrounds** for modern appearance
- **Smooth animations** for error messages and transitions
- **Accessible form controls** with hover states
- **Professional color scheme** (#667eea primary, white backgrounds)
- **Responsive flexbox layouts** for all screen sizes
- **Clear visual feedback** on all user interactions

## 🛠️ Development Commands

| Command | Description |
|---------|-------------|
| `npm start` | Start development server (http://localhost:4200) |
| `npm run build` | Build for production |
| `npm run watch` | Build in watch mode for development |
| `npm test` | Run unit tests |
| `ng generate component name` | Create new component |
| `ng generate service name` | Create new service |

## 📦 Key Technologies

- **Angular 21** - Frontend framework with standalone components
- **TypeScript 5.9** - Type-safe JavaScript
- **RxJS 7.8** - Reactive programming
- **Angular Forms** - Form validation and binding
- **Angular Router** - Client-side routing
- **Vitest 4** - Unit testing framework
- **CSS3** - Styling with animations and gradients

## 🔐 Security Notes

- Session state stored in localStorage (client-side)
- Random variant assignment prevents memorization
- Multiple challenge types increase difficulty for automation
- Consider implementing server-side validation for production use
- CAPTCHA should be combined with rate limiting on backend

## 📝 License

This project is provided as-is for educational and commercial use.

## 🤝 Contributing

For improvements or bug reports, please modify the relevant component files:
- Logic/validation: `captcha/captcha.ts`
- UI/layout: `captcha/captcha.html`
- Styling: `captcha/captcha.css`
- Challenges: `captcha/captcha.service.ts`

## 📧 Support

For issues or questions about implementation, refer to the inline code comments or Angular documentation at [angular.io](https://angular.io).

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
