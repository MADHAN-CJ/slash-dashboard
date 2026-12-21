---
# T30, 16 Dec 2026: the content team's draft. Prompt 1 and its screenshot are real captures from slash.markets, from
# /guides/options-trading-day-job (7 Dec 2026). Prompts 2 and 3 (20 Dec 2026) are the OI and VIX watches captured on
# 8 Dec 2026 for /guides/option-position-alerts, in place of answer 5.5's "I'm long the NIFTY 24500 CE" prompt, which
# was never run: they cover its OI and VIX conditions. They stand in for it: kept at sign-off, 21 Dec 2026.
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
  # From /guides/option-position-alerts: the answer and watch card at about 10:13 am, 8 Dec 2026. The base, 25,12,445
  # units (38,653 contracts), sits between NSE's chain at 09:59:59 (36,084) and 14:34:29 (41,299). Cut: the stale
  # session-hours line and the line with the account's email address.
  - prompt: "Email me if the NIFTY 15 Dec 25,900 put's open interest falls 10% from now"
    output: |-
      Threshold: 2,512,445 × 0.9 = 2,261,200.5.

      WATCHING NIFTY26D1525900PE · NFO
      NIFTY26D1525900PE: NIFTY 15 Dec 25,900 PE open interest falls 10% (to 2,261,200 or below)
      CHECKS Every 5 min […]
      NOW 2512445
      […]
      ENDS 7 Jan, in 30 days
      Watching now. The first check sets the baseline; you'll get an email when it becomes true.
    caption: "The answer in slash.markets on 8 December 2026 at about 10:13 am IST, logged in with Kite; […] marks our cuts. Open interest is in units, 65 to a contract: 25,12,445 units is 38,653 contracts. The watch never fired, and we paused it at 3:19 pm."
    dataDate: 2026-12-08
  # From /guides/option-position-alerts: the answer at about 10:15 am, 8 Dec 2026. India VIX rose from the 14.11 base
  # to close at 14.43 (NSE's index closing values), below the 14.82 trigger. Cut: the card's lines with a second "now"
  # value and the email address, and the stale session-hours line.
  - prompt: "Email me if India VIX rises 5% from now"
    output: |-
      Baseline 14.11 → trigger at 14.8155.

      WATCHING INDIA VIX · NSE
      INDIA VIX: India VIX rises 5% to 14.82 or above (from 14.11)
      CHECKS Every 5 min […]
      ENDS 7 Jan, in 30 days
      […]
      Baseline: the first check sets the baseline and never sends an email.
      Repeats: you get one email each time VIX crosses the level, and no more than one every 15 minutes.
      Session: it pauses if your Zerodha session ends and resumes after your next login.
    caption: "An excerpt from the answer in slash.markets on 8 December 2026 at about 10:15 am IST, logged in with Kite; […] marks our cuts. India VIX closed at 14.43 that day, by NSE's index closing values, so the watch never fired. We paused it at 3:19 pm."
    dataDate: 2026-12-08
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
draft: false
signoff: { by: "Mandar", on: 2026-12-21 }
---
