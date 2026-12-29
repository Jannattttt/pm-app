> **Prerequisite:** Must follow `docs/DESIGN.md` for all colors (`#1D63ED`), typography, input heights (`h-9`), focus rings, and feedback states.

## 1. Routes & Feature Directory Structure
- **Routes:**
  - `/login` — Sign In
  - `/signup?token=...` — Create Account from an invitation (accounts are invitation-only)
  - `/forgot-password` — Request Password Reset Link
  - `/reset-password` — Set New Password (token-based)
- **Files inside `src/features/auth/`:**
  - `components/AuthLayout.tsx` — Shared split-screen wrapper for all unauthenticated routes.
  - `components/OAuthButtons.tsx` — Reusable GitHub & Google OAuth button group.
  - `pages/LoginPage.tsx`, `pages/SignupPage.tsx`, `pages/ForgotPasswordPage.tsx`, `pages/ResetPasswordPage.tsx`
  - `schemas/authSchemas.ts` — Zod validation schemas for React Hook Form.
  - `services/authService.ts` — Mock/API authentication handlers (decoupled from UI).

## 2. Split-Screen Layout (`AuthLayout.tsx`)
- **Desktop (`lg` and up):** Full-viewport 60/40 split: `grid min-h-screen grid-cols-1 bg-white text-slate-900 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]`.
  - **Left Panel (60%, Visual Showcase — `sticky top-0 hidden h-screen flex-col justify-between gap-6 border-r border-slate-200/80 bg-[#F9F8FF] p-10 lg:flex`):**
    - Top: App logo (`BrandLogo`: `#1D63ED` rounded square badge + application name, `text-lg font-bold tracking-tight`).
    - Middle: Illustration (`src/assets/auth-illustration.png`, `min-h-0 w-full flex-1 object-contain`) in `#1D63ED` and its tints on a transparent background. It is decorative, so use an empty `alt`.
    - Bottom (`max-w-md space-y-3`): Product tagline (`text-2xl font-bold tracking-tight`, *"Plan, track and ship as one team."*) + value proposition (`text-sm text-slate-600`, *"Ship faster with structured sprints, clean backlogs, and real-time engineering visibility."*).
  - **Right Panel (40%, Form Canvas — `flex flex-col items-center justify-center px-6 py-12 sm:px-10 lg:px-0`, on white):**
    - Centered form container at 65% of the panel width (`w-full max-w-md space-y-6 lg:w-[65%] lg:max-w-none`).
- **Tablet & Mobile (`< lg`):**
  - Hide the left visual panel (`hidden lg:flex`).
  - Render the app logo directly above the centered `max-w-md` form container on `bg-white`.

## 3. Screen Specifications

### A. Login Page (`/login`)
1. **Header:** Page title (`Welcome back`, `text-2xl font-bold text-slate-900`) + subtitle (`Enter your credentials to access your workspace`, `text-sm text-slate-600`).
2. **OAuth Section (`OAuthButtons`):**
   - Two side-by-side or stacked outline buttons (`h-9 w-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-md flex items-center justify-center gap-2`):
     - **Continue with GitHub**
     - **Continue with Google**
3. **Divider:** Hairline `border-slate-200/80` horizontal line with centered muted label (`or continue with email`, `text-xs text-slate-400 bg-white px-2`).
4. **Form Fields (React Hook Form + Zod):**
   - **Work Email:** `<label>` (`text-xs font-medium text-slate-700`) + `<input type="email">` (`h-9`, placeholder `name@company.com`).
   - **Password:** `<label>` + right-aligned `Forgot password?` link (`text-xs font-medium text-[#1D63ED] hover:underline`) + `<input type="password">` with trailing Lucide `Eye` / `EyeOff` visibility toggle button (`w-4 h-4 text-slate-400`).
5. **Primary Submit CTA:** Full-width `h-9 bg-[#1D63ED] hover:bg-[#1752C9] active:bg-[#1241A1] text-white text-xs font-medium rounded-md` (`Sign in`).
6. **Footer Note:** `Need an account? Ask your administrator for an invitation.` (`text-xs text-slate-600`). No signup link, because accounts are invitation-only. GitHub and Google sign in to existing accounts only.
7. **After Signing In:** Open the page the person first asked for while signed out, such as a shared issue link, otherwise the dashboard. After `Sign out`, always start on the dashboard.

### B. Sign Up Page (`/signup?token=...`)
- **Without an invitation token:** Show only the title `You need an invitation`, a short explanation and the `Back to sign in` link.
- **Invalid, used or expired token:** Show `We can't open this invitation`, the reason and the `Back to sign in` link.
- **While the invitation loads:** Show skeletons matching the title and fields.
1. **Header:** Title (`Join {workspace}`) + subtitle (`Create your account to join as {role}`).
2. **OAuth Section (`OAuthButtons`):** `Sign up with GitHub` and `Sign up with Google` + `or register with email` divider. The provider's email must match the invitation.
3. **Form Fields (React Hook Form + Zod):**
   - **Work Email:** Read-only (`bg-slate-50`), filled from the invitation.
   - **Full Name:** `<input type="text">` (`h-9`, placeholder `Alex Rivera`).
   - **Password:** `<input type="password">` (`h-9`) with visibility toggle + subtle helper hint (`Minimum 8 characters`, `text-xs text-slate-400`).
4. **Primary Submit CTA:** Full-width `h-9 bg-[#1D63ED] hover:bg-[#1752C9] text-white text-xs font-medium rounded-md` (`Create account`).
5. **Footer Link:** `Back to sign in`.
- **When the invited person already has an account:** Leave out Full Name, ask for the existing password and use `Sign in and join`. They land in the workspace they joined.

### C. Forgot Password (`/forgot-password`) & Reset Password (`/reset-password`)
- **Forgot Password:** Email input + `Send reset link` (`bg-[#1D63ED]`) + `Back to sign in` link with Lucide `ArrowLeft` (`w-4 h-4`).
  - *Submitted Confirmation State:* Replace form with a clean success notice (`bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-sm text-emerald-800`) confirming the reset link was sent.
- **Reset Password:** New Password + Confirm Password inputs + `Reset password` (`bg-[#1D63ED]`).

## 4. Interaction, Validation & Error States
- **Field Validation:** Display inline Zod error messages directly beneath invalid inputs (`text-xs text-rose-600 mt-1`) and apply `border-rose-500 focus:ring-rose-500/20` to the input.
- **Submission Loading:** Disable all inputs and OAuth buttons during submission; replace button label with Lucide `Loader2` (`w-4 h-4 animate-spin`) + `Signing in...`.
- **Auth Error Banner:** For invalid credentials or OAuth failures, render a dismissible alert banner above the form (`bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-md p-3 flex items-center gap-2`).
