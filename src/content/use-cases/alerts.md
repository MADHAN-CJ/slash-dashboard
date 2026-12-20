---
# T30, 16 Dec 2026: the content team's draft. Prompt 1 and its screenshot are real captures from slash.markets, from
# /guides/options-trading-day-job (7 Dec 2026). The brief's prompt waits for a capture.
title: "Alerts on your option position, by email"
seoTitle: "AI alerts for Nifty options · slash.markets"
description: "Tell slash.markets what to watch on your position, and it checks in market hours and emails you when your condition is met. Alerts can be delayed."
order: 2
job: "Set a watch on a position in one sentence and hear only when your condition is met."
sub: "Say what to watch on your position, in your own words. slash.markets sets a watch that checks in market hours and emails you when your condition is met. Alerts can be delayed."
problem: "You can't watch the market all day, least of all at work. You hold a position and want to hear only when the setup changes or a level is near, not to keep rechecking the chart."
today:
  - "Recheck the chart between meetings."
  - "Set a price alert in one app and look up open interest in another."
  - "Miss what moved while you weren't looking."
withUs:
  - "Describe the watch in one sentence: the contract, the level and the base."
  - "slash.markets tells you the price it started from and both trigger levels."
  - "A watch lasts up to {alerts.lasts} and emails you when your condition is met."
prompts:
  # From /guides/options-trading-day-job: the answer at 2:53 pm and the Watchers page at 2:54 pm, 7 Dec 2026.
  - prompt: "Set a watch on the NIFTY 25700 PE expiring 8 Dec 2026: email me the first time its last price moves 3% above or 3% below its price right now. Tell me the price you started from and both trigger levels."
    output: |-
      The watch is armed on the NIFTY 25700 PE expiring 8 Dec 2026 (contract NIFTY26D0825700PE). It checks every minute during NFO hours and emails you when the last price first crosses either trigger.
      […]
      Starting price: ₹46.10. […]
      Lower trigger (−3%): ₹44.72 or below.
      Upper trigger (+3%): ₹47.48 or above.
      […]
    image: "../../assets/guides/options-trading-day-job/slash-markets-watch-fired.png"
    imageAlt: "The Watchers page in slash.markets: a watch on NIFTY26D0825700PE marked 'True now', titled 'Last price ≤ 44.72 or ≥ 47.48 (±3% from 46.10)', at 47.9, checking every minute and ending 6 Jan. A note reads 'True since 14:54. It emails again only after it turns false and then true again.' The inbox section lists one email, 'Today 14:54'."
    caption: "The answer in slash.markets on 7 December 2026 at about 2:53 pm IST, then its Watchers page at 2:54 pm, logged in with Kite; […] marks our cuts. We paused the watch at 2:56 pm."
    dataDate: 2026-12-07
  # Answer 5.5's prompt, as the brief asks. Not run yet: running it creates a watch, so we capture it with the team's OK.
  - prompt: "I'm long the NIFTY 24500 CE. Watch the 1H chart and alert me if a candle closes below 24,350, if put OI at 24,500 falls 20% from the open, or if VIX jumps above 16."
    needs: "A dated capture of this prompt's answer in slash.markets, on a market day. It creates a watch, so we run it with the slash.markets team's OK and pause it afterwards."
limits:
  - "Alerts come by email and can be delayed. A watch checks at intervals in market hours, so a move that comes and goes between two checks can be missed."
  - "A watch lasts up to {alerts.lasts}. It pauses when your Zerodha session ends, at {kite.logout} each day, until you log in again."
  - "An alert places no order. slash.markets {kite.access}, so your exit belongs in an order you place with your broker."
faqs:
  - q: "How does slash.markets send alerts?"
    a: "By email. You describe the watch in plain words, it confirms the base and the trigger levels, and it emails you when your condition is met. Alerts can be delayed, so check the exchange's page before you act on one."
  - q: "How long does a watch last?"
    a: "Up to {alerts.lasts}. A watch also pauses when your Zerodha session ends, at {kite.logout} each day, and checks again once you log in."
  - q: "Can a slash.markets alert place an order for me?"
    a: "No. slash.markets {kite.access}. An alert tells you to look; any order is yours to place with your broker."
next: pre-market-brief
publishedAt: 2026-12-16
draft: true
---
