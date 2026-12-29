# Feature Design Spec: Settings (`src/features/settings/`)

> **Prerequisite:** Must follow `docs/DESIGN.md` for colours, typography, cards, forms and feedback states.

## 1. Settings Page (`/settings`)
- Opened from `Settings` in the sidebar or `Profile Settings` in the user menu. Available to everyone who is signed in.
- Each group of settings is a card (`max-w-lg`) with a heading and a short description.

## 2. Profile Card
- **Full Name:** Required.
- **Work Email:** Required and used to sign in. It cannot belong to another account or a pending invitation.
- **Current Password:** Shown only while the email differs from the saved one, and required to change it. Includes a `Forgot password?` link, for people who only use GitHub or Google.
- **Saving:** Disable the fields and show `Saving...`. On success, show `Profile updated` beside the button until the next edit. The sidebar and member lists update immediately.
- **Errors:** Show a taken email or wrong password under its field. Show anything else in a banner above the fields, and keep the entered values.

## 3. Backend Notes
- Identify the user from the session, not from the request.
- Confirm a new email address with a link sent to it before it replaces the old one.
