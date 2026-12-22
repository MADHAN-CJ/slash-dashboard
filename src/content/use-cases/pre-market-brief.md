---
# T30, 16 Dec 2026: the content team's draft. Reworded 21 Dec 2026 (Mandar's D3): the trader asks for the brief each
# morning; slash.markets answers when asked and sends no scheduled brief (its own answer on 21 Dec, 11:05 IST). Both
# prompts were captured on 22 Dec 2026 before the 9:15 open and checked against NSE within a minute of each.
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
  # Captured 22 Dec 2026 at 08:32 IST, logged in with Kite. Checked against NSE's option chain read at 08:32:54 (the six
  # strikes and their OI; PCR and max pain over 24,800 to 26,300) and NSE's index data read at 08:33:05 (spot, India VIX).
  - prompt: "Give me NIFTY's 4H and 1H trend, the top 3 call and put OI strikes for this week's expiry, PCR, VIX and its change, and the levels to watch."
    output: |-
      NIFTY is bearish on both 1H and 4H. Data is as of Monday 21 Dec's close (spot 25,562.55). The market is closed now, and this week's expiry is today, 22 Dec.
      […]

      Open interest, today's expiry
      OI is in contracts (1 lot = 65 units). The usual market reading treats high call OI as resistance and high put OI as support. The data doesn't show who wrote the contracts.

      RANK | CALL STRIKE | CALL OI | PUT STRIKE | PUT OI
      1 | 26,000 | 306,315 | 25,500 | 155,830
      2 | 25,600 | 237,190 | 25,000 | 151,605
      3 | 25,800 | 216,755 | 25,200 | 136,574

      PCR: 0.66. This covers only the ±15 strikes I fetched. […]
      Max pain: 25,600, just above spot.
      VIX: 13.62. […]

      Levels to watch
      Upside: 25,600 is the max pain level and also a heavy call strike. […] 25,800 is the next call-OI strike. 26,000 is the largest call OI […].
      Downside: 25,500 is the largest put OI […].
      […]
    caption: "An excerpt from the answer in slash.markets on 22 December 2026 at about 8:32 am IST, before the 9:15 open, logged in with Kite; […] marks our cuts. The six strikes and their OI equal NSE's option chain as read at 8:32:54 am, and PCR and max pain match it over the same 31 strikes. Spot and India VIX equal NSE's index data as read at 8:33:05 am."
    dataDate: 2026-12-21
  # Captured 22 Dec 2026 at 08:35 IST, logged in with Kite. Both totals and all 8 rows equal NSE's option chain as read
  # at 08:36:22 (OI, and change in OI for 21 Dec against 18 Dec), summed over the 17 strikes from 25,150 to 25,950.
  - prompt: "What changed in NIFTY's open interest since yesterday's close, for this week's expiry? Give the time of your data."
    output: |-
      Call OI rose sharply and put OI fell over Monday's session. The data is Kite's, read at 08:36 IST on Tuesday 22 Dec, with the market closed. […]

      The market hasn't opened today, so there is no change yet since "yesterday's close". Instead, I compared Monday's daily bar with Friday's (18 Dec) close. The expiry is today, 22 Dec, and I covered the 17 strikes around spot (25,562.55). […] OI is in contracts (1 lot = 65 units).

      Net change across those strikes
      Calls: +872,036 contracts
      Puts: −113,314 contracts

      Biggest moves
      STRIKE | TYPE | FRIDAY CLOSE | MONDAY CLOSE | CHANGE
      25,600 | Call | 59,892 | 237,190 | +177,298
      25,700 | Call | 70,330 | 195,561 | +125,231
      25,650 | Call | 20,567 | 138,991 | +118,424
      25,700 | Put | 141,717 | 44,882 | −96,835
      25,800 | Call | 134,984 | 216,755 | +81,771
      25,550 | Call | 9,374 | 89,505 | +80,131
      25,900 | Call | 118,759 | 189,049 | +70,290
      25,800 | Put | 93,716 | 48,110 | −45,606
      […]
    caption: "An excerpt from the answer in slash.markets on 22 December 2026 at about 8:35 am IST, before the 9:15 open, logged in with Kite; […] marks our cuts. Both totals and all eight rows equal NSE's option chain as read at 8:36:22 am."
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
draft: false
signoff: { by: "Mandar", on: 2026-12-22 }
---
