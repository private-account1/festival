# Festival Management & Live Results Portal

A complete, responsive festival management and live results web application built with **React + Vite + TypeScript + Tailwind CSS + Framer Motion + jsPDF + Firebase**.

## Features

- **Public pages**: Home (countdown + stats), Schedules, Results Portal (Leaderboard, Section Leaderboard, Programmes, Candidate Profiles with PDF certificates), Gallery
- **Auth**: Google Sign-In via Firebase Auth
- **Roles**: Admin (full console) and Team Leader (scoped roster/registrations)
- **Admin Console**: Overview, Teams & Roster, Programmes, Results Engine, Gallery moderation, Settings
- **Scoring**: Deterministic point calculation and standings with configurable rules
- **Certificates**: A4 landscape Certificate of Merit PDF via jsPDF
- **Demo mode**: Fully functional with localStorage + seed data (no Firebase required to explore)

## Quick Start

```bash
cd fest-portal
npm install
npm run dev
```

Open http://localhost:5173

### Demo credentials
Sign in with Google (or the UI will work in public mode). For admin/team routes, the AuthContext creates a profile; promote role in Firestore `users/{uid}` document to `"admin"` or `"team_leader"` (and set `teamId` for leaders).

## Firebase Setup

1. Create a Firebase project and enable **Authentication → Google** and **Cloud Firestore**.
2. Copy config into `.env`:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

3. Deploy security rules (see `firestore.rules` below).

## Firestore Security Rules (strict)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() { return request.auth != null; }
    function isAdmin() {
      return isSignedIn() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    function isTeamLeader() {
      return isSignedIn() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'team_leader';
    }
    function teamId() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.teamId;
    }

    match /settings/{doc} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /teams/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /candidates/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /programmes/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /entries/{id} {
      allow read: if true;
      allow create, update: if isAdmin() || (isTeamLeader() && request.resource.data.teamId == teamId());
      allow delete: if isAdmin();
    }
    match /schedules/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /gallery/{id} {
      allow read: if resource.data.status == 'approved' || isAdmin() || (isSignedIn() && resource.data.uploadedBy == request.auth.uid);
      allow create: if isSignedIn();
      allow update, delete: if isAdmin();
    }
    match /users/{uid} {
      allow read: if isSignedIn() && (request.auth.uid == uid || isAdmin());
      allow write: if isAdmin() || (isSignedIn() && request.auth.uid == uid && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'teamId']));
    }
  }
}
```

## Tech Stack

- React 19 + Vite 8 + TypeScript
- Tailwind CSS 4
- Framer Motion
- jsPDF (certificates & print)
- Firebase Auth + Firestore
- React Router 7
- Lucide icons, react-hot-toast, date-fns, clsx

## Project Structure

```
src/
  components/     Navbar, GeometricBackground
  contexts/       AuthContext, DataContext (demo + ready for Firestore)
  pages/          Home, Schedules, Results/*, Gallery, CandidateProfile
  pages/admin/    Admin console tabs
  pages/team/     Team leader console
  lib/            firebase.ts
  utils/          scoring.ts (computeTeamStandings, computeIndividualStandings)
  types/          Shared TypeScript interfaces
```

## Notes

- Scoring tie-break: points → 1sts → Grade A → 2nds → name.
- Individual standings count only individual-type programmes.
- Certificate download appears on hover/focus for scored published programmes only.
- Public Results visibility can be toggled from Admin Overview.
