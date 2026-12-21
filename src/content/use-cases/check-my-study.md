---
# T30, 16 Dec 2026: the content team's draft. Reworded 21 Dec 2026 (Mandar's D4): prompt 1 names the exact MCX contract
# (on 21 Dec a bare "silver" was read as an NSE silver ETF) and no longer says "Here's my chart": the app's question box
# takes text, so the trader describes the study in words. Prompt 2 is the 21 Dec 11:23 IST capture; its day-extreme swing
# prices equal NSE's NIFTY 50 daily highs and lows. Prompt 1 waits for the capture on 22 Dec 2026, checked by hand
# against MCX's Bhav Copy. Levels only, with no entry, stop or target (compliance.md bans targets).
title: "Check my study: a second look at your chart"
seoTitle: "AI second opinion on your chart study · slash.markets"
description: "Describe your chart study or wave count to slash.markets and get a second look, checked against the data, with the levels marked. Analysis, not advice."
order: 5
job: "A second look at your chart or wave count, checked against the data, with levels marked."
sub: "Describe the study you trade from, such as an Elliott Wave count, and name the contract and timeframe. slash.markets checks it against the market data, with an indicator such as RSI, and marks the levels. It is analysis, not advice."
problem: "Many traders run their own method, such as Elliott Wave. Checking a count by hand against the indicators takes time, and there is nobody to ask for a second look."
today:
  - "Recount the waves yourself, on every timeframe."
  - "Check the divergence by eye."
  - "Ask in a group chat and wait."
withUs:
  - "Name the contract and timeframe, and say what you counted."
  - "slash.markets checks it against the data and the indicator you name."
  - "See the levels marked on a chart, with the code behind them."
prompts:
  - prompt: "On the 4H chart of MCX silver futures, the March 2027 contract (SILVER27MARFUT), I count five waves over the last month. Check whether wave 5 is done using RSI divergence, then mark the levels to watch."
    needs: "A dated capture of this prompt's answer in slash.markets (planned for 22 Dec 2026, logged in with Kite), with its swing prices checked against MCX's Bhav Copy. It shows levels only, with no entry, stop or target."
  # Captured 21 Dec 2026 at 11:23 IST, logged in with Kite. Every swing price shown is the day's high or low and equals
  # NSE's NIFTY 50 daily history; intraday swings NSE can't confirm, and the commentary after each divergence, are cut.
  - prompt: "On the NIFTY 1H chart for the last 20 sessions, mark the swing highs and lows and check RSI divergence at each."
    output: |-
      NIFTY 1H, last 20 sessions (23 Nov to 21 Dec 2026). I found 26 swing points, using a 3-bar pivot on 136 hourly bars. […] RSI is 14-period.

      Swing highs (price, RSI, divergence)
      DATE/HOUR | HIGH | RSI | READ
      25 Nov 11:15 | 25,951.65 | 67.9 | first
      26 Nov 10:15 | 25,974.95 | 65.0 | Bearish divergence (higher high, lower RSI)
      1 Dec 09:15 | 26,077.15 | 62.9 | Bearish divergence. […]
      3 Dec 09:15 | 25,820.00 | 41.0 | lower high
      4 Dec 10:15 | 25,802.65 | 56.4 | lower high, RSI higher
      […]
      10 Dec 09:15 | 26,008.25 | 53.1 | lower high
      14 Dec 09:15 | 26,046.40 | 56.3 | higher high, RSI confirms
      15 Dec 09:15 | 26,050.20 | 48.7 | Bearish divergence. […]
      […]
      18 Dec 15:15 | 25,819.60 | 56.5 | lower high

      Swing lows (price, RSI, divergence)
      DATE/HOUR | LOW | RSI | READ
      23 Nov 14:15 | 25,343.85 | 42.4 | first (the window's lowest low)
      […]
    caption: "An excerpt from the answer in slash.markets on 21 December 2026 at about 11:23 am IST, logged in with Kite; […] marks our cuts. Each swing price shown equals NIFTY 50's high or low for that day on NSE. NSE publishes no hourly bars or RSI; the Code tab shows how the answer worked them out."
    dataDate: 2026-12-21
limits:
  - "It marks levels and checks a study against the data. It never gives an entry, a stop or a target, and never says what to trade."
  - "A wave count is a reading. slash.markets checks it against the indicator you name; the decision stays yours."
faqs:
  - q: "Can slash.markets check my Elliott Wave count?"
    a: "It can check a count against the market data and an indicator you name, such as RSI divergence, and mark the levels on a chart. It is analysis, not advice: it never says what to buy or sell."
  - q: "Does slash.markets give entry, stop and target levels?"
    a: "No. It marks the levels traders watch and shows how it found them, but never an entry, a stop or a target. slash.markets is not registered with SEBI as an investment adviser or research analyst."
  - q: "Which markets can I check a study on?"
    a: "On the delayed feed, slash.markets reads {data.exchanges} data. With a free Zerodha account and a Kite login, it reads {kite.data}, so a silver chart on MCX needs that login."
next: option-chain
publishedAt: 2026-12-16
draft: true
---
