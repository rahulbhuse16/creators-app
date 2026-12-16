# PurpleMerit Booking System

An interactive React and TypeScript implementation of the [Creators.app assignment](https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment?node-id=0-1). Built with Vite and Tailwind CSS.

## Run locally

Use Node.js 20.19+ or 22.12+ and npm. From the project directory, run

```sh
npm ci
npm run dev
```

Open the localhost address printed by Vite. Use localhost or HTTPS for browser cryptography and clipboard support.

## Try the flows

| Flow | What to do |
| --- | --- |
| Existing creator | Enter **aanya@example.com** and **Creator@123**. |
| Register | Use a different email, choose a demo password of at least eight characters including a letter, digit and symbol, then complete your profile. Try **aanya** for the username conflict. |
| Mobile | Enter a 10–15 digit number. Use **482916** as the verification code. |
| Reset | Enter an existing email, choose **Forgot password?**, then **Send Reset Link** and **Open demo link**. |
| Social sign-in | Choose Google or Apple and confirm the demo account. |
| Setup | Choose **Set up bookings**, adjust weekly hours and call prices, then save. Saving the initial setup opens the populated dashboard. Use the account menu at the bottom of the sidebar to revisit setup or log out. |
| Calendar | Select Oct 7–10, 2026 to see a warning for two existing calls. Oct 15–18 is already unavailable. Select one day for a single-day block or two for a range. |
| Requests | Open **View details**, accept a request, or decline with a reason and optional reply. Declined, canceled and completed calls appear under **Past calls**. |
| Join | Select the next call’s opening time or choose **Demo call time** from its menu. Switch to **In 10 min** or **Started 2 min ago** to enable **Join now**. |

## Project structure

- `src/auth` contains the login state machine, verification input, profile photo cropping, and website preview.
- `src/bookings` contains the workspace, onboarding, schedule editor, booking rules, requests, dialogs, and call preview. The typed model holds the original fixture data.
- `src/shared` contains shared dialog and form components, the creator model, and browser persistence.
- `src/App.tsx` controls authentication and the active creator. The workspace owns the committed schedule and calls. The settings editor works on a separate draft until the user saves or discards changes.
- `tests/flows.test.tsx` exercises user interactions with Vitest and React Testing Library.

## Checks

```sh
npm test
npm run typecheck
npm run build
npm run preview
```

## Demo boundaries

Use fictional information. The app stores demo profiles, photo crops, password hashes, settings and requests in local storage. The current creator is saved in session storage. To reset the demo, clear the site's browser storage or use a new browser profile.

No backend is required. OAuth, SMS, reset email, notifications, refund and approval processing, AI summaries, live audio/video and public links are simulations. The copy button copies a sample creator URL. Open shows the local booking preview. Schedule settings apply to the preview, and existing calls retain their fixture prices and times. The calendar and call clock use fixed October 2026 examples. Other sidebar sections are outside these flows.

The UI was matched visually to the shared Figma canvas at 1440 × 960 and 1440 × 1024. It uses locally bundled fonts, library icons, initials and a customizable sample website preview. Some source imagery and exact layer values were unavailable through the Figma connector.
