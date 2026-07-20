# HabitKeeper — Bot specification

**Archetype:** custom

**Voice:** encouraging and concise — write every user-facing message, button label, error, and empty state in this voice.

A private, per-user Telegram bot that helps users build and maintain habits through gentle reminders, one-tap completion tracking, and milestone celebrations. It tracks current and best streaks, calculates completion percentages, and provides weekly summaries while maintaining full privacy and respecting user timezones.

> This is the complete contract for the bot. Implement EVERY entry point, flow, feature, integration, and edge case below. The completeness review checks the bot against this document after each build pass.

## Primary audience

- Individual Telegram users seeking a lightweight, private habit tracker with simple interactions and motivating reminders.

## Success criteria

- Users can create and manage habits with one-tap interactions
- Users receive timely, timezone-aware reminders
- Streaks and metrics are accurately tracked and displayed
- Milestone celebrations are delivered at predefined thresholds
- All data remains private and tied to the user's Telegram account

## Entry points

Every feature must be reachable from the bot's command/button surface (button-first; only /start and /help are slash commands).

- **/start** (command, actor: user, command: /start) — Open the main menu
- **/help** (command, actor: user, command: /help) — Show help and quick explanation
- **My habits** (button, actor: user, callback: habits:dashboard) — View all habits with next reminder, current streak, and status
  - inputs: Telegram user ID
  - outputs: Habit list with metrics
- **Create new habit** (button, actor: user, callback: habits:create) — Start the guided habit creation process
  - inputs: Telegram user ID
  - outputs: Habit creation wizard
- **Weekly summary** (button, actor: user, callback: habits:weekly_summary) — View a 7-day summary of habit completions
  - inputs: Telegram user ID
  - outputs: Weekly summary with completion percentages
- **Mark Done** (button, actor: user, callback: habit:mark_done) — Record a habit as completed for the current day
  - inputs: Habit ID, Telegram user ID
  - outputs: Updated habit status and streak metrics
- **Mark Skipped** (button, actor: user, callback: habit:mark_skipped) — Mark a habit as intentionally skipped for the current day
  - inputs: Habit ID, Telegram user ID
  - outputs: Updated habit status and streak metrics
- **Mark Failed** (button, actor: user, callback: habit:mark_failed) — Mark a habit as missed/failed for the current day
  - inputs: Habit ID, Telegram user ID
  - outputs: Updated habit status and streak metrics

## Flows

### Onboarding
_Trigger:_ /start

1. Greeting message
2. Quick explanation of features
3. Option to create first habit or view examples

_Data touched:_ User

### Create Habit
_Trigger:_ habits:create

1. Ask for habit name
2. Ask for schedule type (daily/weekdays/weekly)
3. Ask for reminder time (local time)
4. Ask for timezone (default from Telegram)
5. Ask for optional description
6. Confirm habit details

_Data touched:_ Habit

### View Dashboard
_Trigger:_ habits:dashboard

1. List all habits with next reminder, current streak, and status
2. Open habit details on tap

_Data touched:_ Habit, Day record, Streaks and metrics

### Daily Reminder
_Trigger:_ scheduled_reminder

1. Send reminder message with current streak and best streak
2. Display one-tap actions: Done, Skip, Fail

_Data touched:_ Habit, Day record, Streaks and metrics

### Manual Adjustments
_Trigger:_ habit:edit

1. Change past day status
2. Pause/Resume habit
3. Change schedule/reminder time

_Data touched:_ Habit, Day record

### Weekly Summary
_Trigger:_ habits:weekly_summary

1. Show 7-day summary per habit
2. Display completion percentage for the week

_Data touched:_ Day record, Streaks and metrics

### Milestone Celebration
_Trigger:_ milestone_reached

1. Send milestone message with encouraging note

_Data touched:_ Streaks and metrics

## Data entities

Durable data (must survive a restart) uses the toolkit's persistent store, never in-memory maps.

- **User** _(retention: persistent)_ — Telegram user account information
  - fields: Telegram user ID, Preferred language (Russian/English)
- **Habit** _(retention: persistent)_ — User-defined habit with schedule and metadata
  - fields: Habit ID, Title, Description, Schedule type, Reminder time, Timezone, Status (active/paused), Creation date
- **Day record** _(retention: persistent)_ — Record of a habit's status for a specific day
  - fields: Habit ID, Date (local to habit's timezone), Status (done/skipped/failed/unset), Timestamp of confirmation
- **Streaks and metrics** _(retention: persistent)_ — Calculated metrics for habit progress
  - fields: Current streak length, Best streak length, Completion percentage over period
- **Milestone** _(retention: persistent)_ — Predefined thresholds for celebration
  - fields: Milestone threshold (days), Celebration message

## Integrations

- **Telegram** (required) — Bot API messaging and user identification
Call external APIs against their real contract (correct endpoints, ids, params); credentials from env. Do not fake responses.

## Owner controls

- Configure milestone thresholds
- Set default language options
- Manage data retention policies
- Monitor system health and usage metrics

## Notifications

- Daily reminders at habit-specified local time
- Milestone celebrations when thresholds are reached
- Weekly summary notifications (optional)

## Permissions & privacy

- All habits and history are private to the user's Telegram account
- No external sharing by default
- User can opt out of reminders per habit or globally
- Data is stored securely and not shared with third parties

## Edge cases

- User changes timezone while habit is active
- User marks a day as done after the local day boundary
- User edits past day status affecting streaks
- User creates a habit with the same name as an existing one
- User tries to mark a day as done/skipped/fail multiple times

## Required tests

- End-to-end test of habit creation and tracking flow
- Test of daily reminder delivery with correct timezone handling
- Test of streak calculation after manual edits
- Test of milestone celebration messages at thresholds
- Test of weekly summary accuracy

## Assumptions

- Telegram account is the sole identity mechanism
- Default timezone is from Telegram profile
- Milestone thresholds are 3,7,14,30,60,100 days
- Russian is the primary language with English fallback
- One-tap interactions use inline buttons
