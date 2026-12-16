---
# T30, 16 Dec 2026: the content team's draft. No capture yet: both prompts are placeholders until we capture the brief in
# slash.markets on a market day, so this page can't go live before then.
title: "A pre-market brief before 9:15"
seoTitle: "AI pre-market brief for Nifty traders · slash.markets"
description: "Ask slash.markets for one brief before the open: Nifty's trend, the open interest strikes for the expiry, PCR, India VIX and the levels traders watch."
order: 3
job: "One brief before the open in place of scanning several apps."
sub: "Ask once for Nifty's trend, the strikes with the most open interest for this week's expiry, PCR, India VIX and the levels to watch. slash.markets builds the brief from market data."
problem: "Before the open you scan several apps: the index, the option chain, VIX and the news. You want it in one place, in a few minutes, before 9:15."
today:
  - "Open several apps before the open, one for each number."
  - "Work out the open interest strikes and PCR from the chain."
  - "Note the levels by hand, every morning."
withUs:
  - "Ask for the brief in one sentence, with the numbers you want in it."
  - "Get the answer, a chart and the code it ran."
  - "Ask a follow-up on any number in it."
prompts:
  - prompt: "Every trading day at 8 AM, give me NIFTY's 4H and 1H trend, the top 3 call and put OI strikes for this week's expiry, PCR, VIX and its change, and the levels to watch."
    needs: "A dated capture of this brief in slash.markets, before the open on a market day. Until then this page can't go live."
  - prompt: "What changed in NIFTY's open interest since yesterday's close, for this week's expiry? Give the time of your data."
    needs: "A dated capture of this follow-up in slash.markets, checked against NSE's option chain at the same minute."
limits:
  - "The brief describes past and current data. It gives the levels traders watch, never a forecast or what to trade."
  - "Without a Kite login, the data is delayed by {data.delayMinutes} minutes."
faqs:
  - q: "What goes into a slash.markets pre-market brief?"
    a: "What you ask for: for example Nifty's trend, the strikes with the most open interest for the expiry, PCR, India VIX and the levels to watch. It builds the brief from market data and gives the time of its data."
  - q: "Does the brief say where Nifty will open?"
    a: "No. It describes the data as it stands, with readings traders use, and never forecasts prices or says what to trade."
  - q: "Do I need a Kite login for the brief?"
    a: "No, but without one the data is delayed by {data.delayMinutes} minutes. With a free Zerodha account and a Kite login, the data is live."
next: python
publishedAt: 2026-12-16
draft: true
---
