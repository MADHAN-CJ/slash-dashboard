---
# T30, 16 Dec 2026: the content team's draft. Reworded 21 Dec 2026 (Mandar's D3): the trader asks for the brief each
# morning; slash.markets answers when asked and sends no scheduled brief (its own answer on 21 Dec, 11:05 IST). Prompt 2
# is the 21 Dec 11:09 IST capture, equal to NSE's option chain as on 11:08:58. Prompt 1 waits for the capture before 9:15
# on 22 Dec 2026; the page goes live only after it.
title: "A pre-market brief before 9:15"
seoTitle: "AI pre-market brief for Nifty traders · slash.markets"
description: "Ask slash.markets each morning for one brief before the open: Nifty's trend, the open interest strikes for the expiry, PCR, India VIX and key levels."
order: 3
job: "One brief before the open, each morning you ask, in place of scanning several apps."
sub: "Each morning before 9:15, ask once for Nifty's trend, the strikes with the most open interest for this week's expiry, PCR, India VIX and the levels to watch. slash.markets builds the brief from market data at the minute you ask."
problem: "Before the open you scan several apps: the index, the option chain, VIX and the news. You want it in one place, in a few minutes, before 9:15."
today:
  - "Open several apps before the open, one for each number."
  - "Work out the open interest strikes and PCR from the chain."
  - "Note the levels by hand, every morning."
withUs:
  - "Ask for the brief each morning in one sentence, with the numbers you want in it."
  - "Get the answer, a chart and the code it ran."
  - "Ask a follow-up on any number in it."
prompts:
  - prompt: "Give me NIFTY's 4H and 1H trend, the top 3 call and put OI strikes for this week's expiry, PCR, VIX and its change, and the levels to watch."
    needs: "A dated capture of this brief in slash.markets before 9:15 on a market day (planned for 22 Dec 2026), checked against NSE. Until then this page can't go live."
  # Captured 21 Dec 2026 at 11:09 IST, logged in with Kite. All 8 rows equal NSE's option chain as on 11:08:58 (OI and
  # change in OI), and the window totals equal our sums over NSE's table for 25,350 to 25,850.
  - prompt: "What changed in NIFTY's open interest since yesterday's close, for this week's expiry? Give the time of your data."
    output: |-
      Data time: 11:09 IST on Mon 21 Dec […]. The baseline is Friday 18 Dec's daily bar […]. Figures are in lots, for the 11 strikes from 25,350 to 25,850.

      Total call OI in this window went from 459k to 1.758M lots, a gain of 1.30M lots (+283%).
      Put OI went from 961k to 1.474M lots, a gain of 513k lots (+53%).
      […]

      Largest changes by strike
      STRIKE | SIDE | FRIDAY CLOSE | NOW | CHANGE
      25,600 | CE | 59,892 | 348,215 | +288,323
      25,700 | CE | 70,330 | 326,760 | +256,430
      25,650 | CE | 20,567 | 263,170 | +242,603
      25,600 | PE | 141,627 | 339,195 | +197,568
      25,800 | CE | 134,984 | 296,638 | +161,654
      25,750 | CE | 46,148 | 174,221 | +128,073
      25,500 | PE | 143,250 | 253,820 | +110,570
      25,550 | PE | 72,530 | 175,736 | +103,206
      […]
    caption: "An excerpt from the answer in slash.markets on 21 December 2026 at about 11:09 am IST, logged in with Kite, for the 22 Dec expiry; […] marks our cuts. Every row equals NSE's option chain as on 11:08:58, in contracts."
    dataDate: 2026-12-21
limits:
  - "The brief describes past and current data. It gives the levels traders watch, never a forecast or what to trade."
  - "Without a Kite login, the data is delayed by {data.delayMinutes} minutes."
faqs:
  - q: "What goes into a slash.markets pre-market brief?"
    a: "What you ask for: for example Nifty's trend, the strikes with the most open interest for the expiry, PCR, India VIX and the levels to watch. It builds the brief from market data and gives the time of its data."
  - q: "Does slash.markets send the brief by itself every morning?"
    a: "No. slash.markets answers when you ask and doesn't send reports on a schedule. Ask for the brief each morning before the open, in the same words, and it builds it from the data at that minute. Watches are separate: one {alerts.how}."
  - q: "Does the brief say where Nifty will open?"
    a: "No. It describes the data as it stands, with readings traders use, and never forecasts prices or says what to trade."
  - q: "Do I need a Kite login for the brief?"
    a: "No, but without one the data is delayed by {data.delayMinutes} minutes. With a free Zerodha account and a Kite login, the data is live."
next: python
publishedAt: 2026-12-16
draft: true
---
