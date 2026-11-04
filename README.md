# DOSTH Mobile Application

DOSTH is a mobile application designed to connect customers with nearby verified helpers for on-demand services.

The application supports two user roles:

* **Customer:** Browse services and request assistance.
* **Helper:** Receive and manage service requests.

This repository contains the mobile application built using React Native, Expo, and TypeScript.

## Tech Stack

| Technology        | Purpose                         |
| ----------------- | ------------------------------- |
| React Native      | Mobile application development  |
| Expo SDK 58       | Development and build tooling   |
| TypeScript        | Type safety                     |
| Expo Router       | File-based navigation           |
| Axios             | HTTP client                     |
| Expo SecureStore  | Secure local token storage      |
| React Context API | Authentication state management |

## Prerequisites

Make sure you have the following installed:

* Node.js (LTS recommended)
* npm
* Git
* Expo Go on your Android or iOS device, or an Android/iOS emulator

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Quess-Project-Team/Dosth-mobile-application.git
```

### 2. Navigate to the project directory

```bash
cd Dosth-mobile-application
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a local `.env` file using the example configuration:

**PowerShell:**

```powershell
Copy-Item .env.example .env
```

Add or update the following variable in `.env`:

```env
EXPO_PUBLIC_API_URL=http://localhost:8080/api/v1
```

Replace the URL with the appropriate backend address when integrating with the Spring Boot server.

**Important:**

* Environment variables prefixed with `EXPO_PUBLIC_` are bundled into the client application.
* Never store passwords, private API keys, or other secrets in these variables.
* For testing on a physical device, use your development machine's reachable LAN IP address instead of `localhost`.

### 5. Start the development server

```bash
npm start
```

You can also use:

```bash
npm run android
```

```bash
npm run ios
```

```bash
npm run web
```

Scan the QR code displayed in the terminal using Expo Go to launch the application on your device.

## Project Structure

```text
src/
├── app/
│   ├── (auth)/
│   │   ├── login.tsx
│   │   └── otp.tsx
│   │
│   ├── customer/
│   │   └── (tabs)/
│   │       ├── _layout.tsx
│   │       ├── index.tsx
│   │       └── profile.tsx
│   │
│   ├── helper/
│   │   └── (tabs)/
│   │       ├── _layout.tsx
│   │       ├── index.tsx
│   │       └── profile.tsx
│   │
│   ├── _layout.tsx
│   └── index.tsx
│
├── constants/
│   └── theme.ts
│
├── context/
│   └── authContext.tsx
│
├── services/
│   ├── api.ts
│   ├── authService.ts
│   └── tokenStorage.ts
│
└── types/
    └── auth.ts
```

### Architecture Overview

* **app:** Application screens and navigation.
* **constants:** Shared theme configuration.
* **context:** Global authentication state.
* **services:** API client, authentication logic, and secure storage.
* **types:** TypeScript interfaces and application types.

## Current Features

* Phone number login interface.
* OTP verification interface.
* Customer and Helper role-based navigation.
* Separate dashboards and profile screens.
* Session persistence using Expo SecureStore.
* Authentication-based route protection.
* Shared theme configuration.
* Axios API client with automatic JWT attachment.
* Environment-based API configuration.

## Mock Authentication

The current implementation uses mock authentication for frontend development and navigation testing.

**Development OTP:**

```text
123456
```

The mock authentication service simulates OTP verification locally.

Production authentication, real OTP delivery, server-side role validation, and token refresh will be integrated with the Spring Boot backend.

## Available Scripts

| Command            | Description                                       |
| ------------------ | ------------------------------------------------- |
| `npm start`        | Start the Expo development server                 |
| `npm run android`  | Start the Android development target              |
| `npm run ios`      | Start the iOS development target                  |
| `npm run web`      | Start the web development target                  |
| `npx tsc --noEmit` | Run TypeScript validation                         |
| `npx expo-doctor`  | Check Expo project configuration and dependencies |

## Development Notes

* Follow the existing folder structure when adding new screens and services.
* Keep authentication and API logic inside the services/context layers.
* Use the shared theme constants instead of duplicating styling values.
* Never commit `.env` files or sensitive credentials.
* Follow the team's Git branching and Pull Request workflow.

## Project Status

The initial mobile application foundation and authentication flow have been implemented.

Further frontend functionality and backend integration will be developed as the project requirements are finalized.
