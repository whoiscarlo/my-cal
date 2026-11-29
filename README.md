# my-cal

A simple Calendly-style booking page built with SolidJS, Vite and Tailwind v4.

Pick a day, pick a time, click **Next**, enter your details, and you get a confirmation screen. Nothing is saved yet: there is no backend.

## Run it

```sh
npm install
npm run dev      # http://localhost:4346
npm run test     # Vitest
npm run lint     # house style in .ts/.tsx: arrow functions with block bodies, no enums,
                 # interfaces for shapes, no static-only classes, no function-taking helpers,
                 # no `as` casts, no 1-letter names, no any, no console;
                 # and no em or en dashes in any file git tracks
npm run build
```

## Change the event

Everything about the bookable event lives in `src/data/mockEventType.ts`:

| Field | What it does |
|---|---|
| `hostTimeZone` | The zone the working hours are written in |
| `workingWeekdays` | 1 = Monday ... 7 = Sunday |
| `dailySlotStarts` | Start times each working day, `'HH:mm'` |
| `bookingWindowDays` | How far ahead visitors may book |
| `minimumNoticeHours` | Slots starting sooner than this are hidden |

Visitors see the times converted to whatever time zone they pick.

## Layout

- `src/pages/`: booking page, confirm page, 404
- `src/components/booking/`: host panel, month calendar, time slots, time zone picker
- `src/utils/`: date, time zone, availability and form validation helpers (each has a test next to it)
- `eslint-rules/`: the house-style checks a selector cannot express (dashes, static-only classes, helpers that take a function), with tests
- `scripts/checkDashes.js`: the dash check for files ESLint does not read (HTML, Markdown, CSS)
