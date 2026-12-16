---
# T30, 16 Dec 2026: the content team's draft. Prompts 1 and 2 are real captures from slash.markets, from
# /guides/options-trading-day-job and /guides/us-data-releases-mcx (7 Dec 2026). The brief's RSI and 20 EMA
# prompt waits for a capture.
title: "Python on Indian market data: indicators and scans"
seoTitle: "Python on NSE data with AI · slash.markets"
description: "slash.markets writes and runs Python next to the market data, so it can compute indicators, scan candles and compare instruments, and show you the code."
order: 4
job: "Indicators, scans and comparisons computed on real data, with the code shown."
sub: "Ask for an indicator, a scan or a comparison in plain words. The slash.markets agent writes Python, runs it in a sandbox next to the market data and shows the answer, a chart and the code."
problem: "You trade your own method and want the tracking and calculation done for you: an indicator on a timeframe, a scan across candles, a comparison of two contracts, without writing and maintaining scripts yourself."
today:
  - "Export candles to a spreadsheet and build the formulas yourself."
  - "Write a script, then keep it working when the data changes."
  - "Trust a number you can't check."
withUs:
  - "Ask for the calculation in plain words."
  - "slash.markets writes the Python and runs it next to the data."
  - "Read the code in the Code tab, so you can check how it got each number."
prompts:
  # From /guides/options-trading-day-job, 7 Dec 2026 at about 2:58 pm.
  - prompt: "On Fri 4 Dec 2026, for the NIFTY 25700 PE expiring 8 Dec 2026, using 5-minute candles: its open, high and low, with the time of each. Are prices per unit?"
    output: |-
      […]
      First candle with a high of ₹250 or more: the 10:00 candle. It opened at 177.65, high 269.90, low 157.40 and closed at 260.25.
      First candle with a low of ₹100 or less: the 11:30 candle. It opened at 111.20, high 111.50, low 98.50 and closed at 106.55.

      For the day, the highest high was ₹295.75 and the lowest low was ₹90.00.
    caption: "An excerpt from the answer in slash.markets on 7 December 2026 at about 2:58 pm IST, logged in with Kite; […] marks our cut."
    dataDate: 2026-12-04
  # From /guides/us-data-releases-mcx, 7 Dec 2026 at about 12:32 pm.
  - prompt: "On Friday 4 Dec 2026 the US jobs report came out at 7:00 pm IST. Using 5-minute candles of the nearest MCX gold and crude oil futures, show each one's price at 6:55 pm and at 7:30 pm, and its high and low between 7:00 and 7:30 pm. Which contracts did you use?"
    output: |-
      Here are the prices from the 5-minute candles on Friday 4 Dec 2026. I took "price at 6:55 pm" as the open of the 18:55 candle and "price at 7:30 pm" as the open of the 19:30 candle. The 7:00–7:30 high and low cover the six candles from 19:00 to 19:25.

      | 6:55 PM | 7:30 PM | HIGH, 7:00–7:30 | LOW, 7:00–7:30
      Gold (GOLD27FEBFUT) | ₹126,389 | ₹128,546 | ₹128,744 (19:10 candle) | ₹126,471 (19:00 candle)
      Crude oil (CRUDEOIL26DECFUT) | ₹7,671 | ₹7,687 | ₹7,708 (19:25 candle) | ₹7,647 (19:00 candle)
      […]
    caption: "An excerpt from the answer in slash.markets on 7 December 2026 at about 12:32 pm IST, logged in with Kite; […] marks our cuts. MCX data needs a Kite login."
    dataDate: 2026-12-04
  - prompt: "Calculate 14-period RSI and the 20 EMA on BANKNIFTY 1H for the last 30 days, and flag where RSI diverged from price."
    needs: "A dated capture of this prompt's answer and chart in slash.markets, as the brief asks."
limits:
  - "The sandbox can read market data and draw on charts. It cannot place orders or reach the internet."
  - "Indicators describe past prices. slash.markets shows the numbers and the code, never what to trade."
faqs:
  - q: "Do I need to know Python to use slash.markets?"
    a: "No. You ask in plain words and the slash.markets agent writes the Python. The code is shown in the Code tab, so you can read how it got each number if you want to."
  - q: "Where does the Python code run?"
    a: "In a sandbox on slash.markets' own servers, next to the market data. The code can read market data and draw on charts. It cannot place orders or reach the internet."
  - q: "Which indicators can slash.markets compute?"
    a: "Built in: {analytics.indicators}. Anything else can be written in Python and computed on the same data, and the code is shown so you can check it."
next: check-my-study
publishedAt: 2026-12-16
draft: true
---
