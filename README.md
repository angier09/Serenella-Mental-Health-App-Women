# Serenella Mental Health App

Serenella is a mobile mental-health support application built with Expo, React Native, TypeScript, Supabase, Agora, and several Expo device APIs. The app is designed for two main user groups: clients seeking mental-health support and therapists who can register, become verified, and provide sessions.

The project includes authentication, mental-health assessments, personalized wellness content, emergency/SOS support, therapist discovery, appointment booking, payment flow, AI-assisted chat, meditation music, mood tracking, and real-time video therapy sessions.

![Architecture Diagram](./architecture_diagram.png)

## Project Status

This repository currently contains the full Expo project, Android native project, UI assets, documentation files, and an initialized Git repository.

Important security note: before publishing this project publicly, move all API keys and service credentials out of source files and into environment variables. Some keys are currently hardcoded in files such as `lib/supabase.ts`, `lib/agora-services.ts`, `app/chatbot.tsx`, and `app/(tabs)/SOS.tsx`.

## Core Features

- Client and therapist authentication with Supabase Auth.
- Separate login behavior for regular users and therapists.
- User registration with profile, address, and emergency contact details.
- Therapist registration with education, license, CNIC, experience, hourly rate, and verification status.
- First-time user assessment flow before dashboard access.
- Dynamic assessment questions and options loaded from Supabase.
- Beck Anxiety Inventory (BAI) screening with saved history.
- DASS screening for depression, anxiety, and stress with saved history.
- Personalized dashboard with wellness cards, therapist entry points, assessments, and music recommendations.
- Therapist listing with filters for psychologist and psychiatrist profiles.
- Appointment booking and local payment form flow.
- Appointment list and appointment detail screens with cancel/reschedule actions.
- Agora-powered video call screen for therapy sessions.
- AI chatbot powered by Groq.
- Meditation and sleep music from the Jamendo API.
- Audio player with play, pause, seek, and progress display.
- SOS emergency screen using location, SMS, and EmailJS email alerts.
- Mood tracking and hobby/progress screens.
- Light and dark theme support through a shared theme context.
- Android native project included for development builds.

## Tech Stack

### Frontend

- Expo SDK 52
- React Native 0.76
- React 18
- TypeScript
- Expo Router for file-based navigation
- React Navigation bottom tabs
- Expo Vector Icons and Lucide React Native
- React Native SVG
- React Native Reanimated
- React Native Calendars
- React Native Circular Progress Indicator

### Backend and Services

- Supabase Auth for user sessions.
- Supabase Database for profiles, therapists, assessments, emergency contacts, bookings, and test history.
- Agora RTC for live video therapy calls.
- Groq SDK for the AI chatbot.
- Jamendo API for meditation and calming music.
- EmailJS for emergency email alerts.
- Expo SMS for emergency text messages.
- Expo Location for emergency location lookup.
- Expo AV for audio playback.

### Native and Build Tooling

- Expo Dev Client
- EAS Build configuration
- Android Gradle project
- Jest with `jest-expo`
- Expo lint tooling

## System Design

Serenella is organized as a client-side Expo application with external backend and service integrations. Most business workflows are implemented in React Native screens under the `app` directory, while reusable UI, theme, hooks, and service clients live in shared folders.

```mermaid
flowchart TD
    A["Mobile App: Expo + React Native"] --> B["Expo Router Navigation"]
    B --> C["Auth Screens"]
    B --> D["Client Dashboard"]
    B --> E["Therapist Dashboard"]
    B --> F["Assessments"]
    B --> G["Appointments"]
    B --> H["Video Call"]
    B --> I["SOS"]
    B --> J["Music Player"]
    B --> K["AI Chatbot"]

    C --> L["Supabase Auth"]
    D --> M["Supabase Database"]
    E --> M
    F --> M
    G --> M
    H --> N["Agora RTC"]
    I --> O["Expo Location"]
    I --> P["Expo SMS"]
    I --> Q["EmailJS"]
    J --> R["Jamendo API"]
    K --> S["Groq API"]
```

## App Flow

1. A user opens the app at `app/index.tsx`, the login screen.
2. The user selects whether they are signing in as a client or therapist.
3. Supabase Auth validates the credentials.
4. If the user is a client, the app checks the `profiles` table and then checks whether assessment results exist.
5. If no assessment exists, the user is sent to the assessment screen before reaching the dashboard.
6. If the user is a therapist, the app checks the `therapist_profiles` table and only allows verified therapists into the therapist dashboard.
7. The dashboard exposes mental-health tools, therapist discovery, assessments, music, SOS, and chatbot features.
8. Appointments are stored in Supabase and can be viewed, cancelled, or joined through a video call screen.
9. Video sessions use Agora channels generated from a session id.

## Main Folder Structure

```text
.
|-- app/                         # Expo Router screens and route groups
|   |-- index.tsx                # Login screen
|   |-- signup.tsx               # Client and therapist registration
|   |-- dashboard.tsx            # Main client dashboard
|   |-- assessment.tsx           # Dynamic Supabase-backed assessment
|   |-- BAI.tsx                  # Beck Anxiety Inventory
|   |-- DASS.tsx                 # DASS screening
|   |-- chatbot.tsx              # Groq-powered chatbot
|   |-- therapistList.tsx        # Therapist search/list
|   |-- therapistInfo.tsx        # Therapist details and session entry
|   |-- therapistDashboard.tsx   # Therapist dashboard
|   |-- video-call-screen.tsx    # Video call route
|   `-- (tabs)/                  # Tab/hidden screens: SOS, music, payments, appointments
|-- assets/                      # Images, icons, splash assets, fonts
|-- components/                  # Reusable UI and video-call components
|-- constants/                   # Theme colors
|-- context/                     # Theme provider
|-- hooks/                       # Shared hooks
|-- lib/                         # Supabase and Agora service clients
|-- android/                     # Native Android project
|-- app.json                     # Expo app configuration
|-- eas.json                     # EAS build configuration
|-- package.json                 # Scripts and dependencies
`-- tsconfig.json                # TypeScript configuration
```

## Key Screens and Responsibilities

| Area | Files | Purpose |
| --- | --- | --- |
| Authentication | `app/index.tsx`, `app/signup.tsx`, `app/forgotPassword.tsx` | Login, registration, password recovery, user-type routing |
| Dashboard | `app/dashboard.tsx` | Main client hub with wellness content and navigation |
| Assessments | `app/assessment.tsx`, `app/BAI.tsx`, `app/DASS.tsx` | Initial assessment, BAI, DASS, scoring, and history |
| Therapist Flow | `app/therapistList.tsx`, `app/therapistInfo.tsx`, `app/therapistDashboard.tsx` | Therapist discovery, details, therapist home |
| Appointments | `app/(tabs)/payment.tsx`, `app/(tabs)/appointments.tsx`, `app/(tabs)/appointmentDetails.tsx` | Booking, payment form, appointment management |
| Video Calls | `app/video-call-screen.tsx`, `components/video-call/agora-video-view.tsx`, `lib/agora-services.ts` | Agora RTC setup, join/leave call, local and remote video |
| SOS | `app/(tabs)/SOS.tsx`, `app/emergencyContact.tsx` | Emergency contacts, location, SMS, email alert |
| Music | `app/(tabs)/music/sleepMusic.tsx`, `app/(tabs)/music/musicPlayer.tsx` | Jamendo track listing and Expo AV playback |
| Chatbot | `app/chatbot.tsx` | AI therapist-style assistant powered by Groq |
| Theme | `context/ThemeContext.tsx`, `constants/Colors.ts` | Shared light/dark theme state |

## Database Tables Used

The app expects these Supabase tables or equivalent schemas:

- `profiles`
- `therapist_profiles`
- `emergency_contacts`
- `assessment_questions`
- `assessment_options`
- `assessment_results`
- `BAI`
- `DASS`
- `bookings`

## Environment Variables

Create a `.env` file locally for secrets. Do not commit `.env` to GitHub.

Recommended variables:

```bash
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_AGORA_APP_ID=your_agora_app_id
EXPO_PUBLIC_GROQ_API_KEY=your_groq_api_key
EXPO_PUBLIC_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
EXPO_PUBLIC_EMAILJS_SERVICE_ID=your_emailjs_service_id
EXPO_PUBLIC_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
EXPO_PUBLIC_JAMENDO_CLIENT_ID=your_jamendo_client_id
```

For production, Agora tokens should be generated by a backend token server instead of using `null` tokens in the mobile app.

## Installation

Install dependencies:

```bash
npm install
```

Start the Expo development server:

```bash
npm start
```

Run on Android:

```bash
npm run android
```

Run on iOS:

```bash
npm run ios
```

Run on web:

```bash
npm run web
```

Run tests:

```bash
npm test
```

Run linting:

```bash
npm run lint
```

## GitHub Push Commands

This folder already has Git initialized and currently has a remote named `origin`:

```bash
git remote -v
```

If you want to push to the existing remote, run:

```bash
git status
git add .
git commit -m "Initial commit for Serenella mental health app"
git branch -M main
git push -u origin main
```

If you created a new GitHub repository and need to change the remote URL, run:

```bash
git remote set-url origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
git status
git add .
git commit -m "Initial commit for Serenella mental health app"
git branch -M main
git push -u origin main
```

If there is no remote configured, add one:

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
git add .
git commit -m "Initial commit for Serenella mental health app"
git branch -M main
git push -u origin main
```

If GitHub rejects the push because the remote repository already has a README or other files, first pull the remote history:

```bash
git pull origin main --allow-unrelated-histories
git push -u origin main
```

## Before Publishing Publicly

- Remove hardcoded keys from source code.
- Rotate any keys that were already committed or shared.
- Keep `.env` ignored.
- Verify Supabase Row Level Security policies.
- Use a backend token server for Agora production sessions.
- Replace test payment handling with a real payment provider before production use.
- Review mental-health safety copy and crisis escalation language before real deployment.

## License

This project currently uses the ISC license from `package.json`.
