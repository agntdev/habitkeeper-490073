import { Composer } from "grammy";

// SCAFFOLD — generated from the bot blueprint BEFORE the agent runs.
// Keep a LIVE registration (.command / .callbackQuery / …) so this feature is
// never an empty stub. Replace the reply body with real logic + copy; if you
// change the user-facing text, update tests/specs to match EXACTLY.
// Do NOT rewrite src/bot.ts — buildBot() already auto-loads this module.
// Menu: wire this into /start via registerMainMenuItem({ label: "Weekly summary", data: "habits:weekly_summary" }) if the toolkit exposes it.

const composer = new Composer();

composer.callbackQuery("habits:weekly_summary", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply("View a 7-day summary of habit completions");
});

export default composer;
