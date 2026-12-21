---
# T30, 16 Dec 2026: the content team's draft. The prompts and outputs are real captures from slash.markets, each already
# checked against NSE's own records in the guide it comes from (named in the comment above it).
# {fact.names} are filled from src/data/facts.json when the page builds.
title: "Option chain analysis with AI: OI, PCR and max pain"
seoTitle: "AI option chain analysis for Nifty · slash.markets"
description: "Ask slash.markets for open interest, the change in OI, PCR and max pain for an NSE expiry, and get an answer, a chart and the code, from exchange data."
order: 1
job: "Open interest, the change in OI, PCR and max pain for an expiry, without working them out by hand."
sub: "Ask in plain words for the strikes with the most open interest, how it changed since the last close, PCR and max pain. slash.markets works them out from the option chain and shows the answer, a chart and the code."
problem: "You can't watch the option chain all day. Finding where open interest is building means going through the chain strike by strike, working the numbers out by hand, and doing it again as the session moves."
today:
  - "Open the exchange's option chain and read each strike's open interest by hand."
  - "Work out PCR and max pain yourself, or find a site that shows them."
  - "Do it all again when the numbers move."
withUs:
  - "Ask for the strikes, the change in OI, PCR and max pain in one sentence."
  - "Read the answer in the {agent.answerTabs} tabs, with the time of the data."
  - "Live data with a Kite login; without one, data delayed by {data.delayMinutes} minutes."
prompts:
  # From /guides/ai-for-trading-india. Matches NSE's change in OI as on 09:56:49, times 65.
  - prompt: "For the 15 Dec 2026 Nifty expiry, right now: which five call and five put strikes have added the most open interest since yesterday's close? Give each change in contracts and the time of your data."
    output: |-
      Data time: 8 Dec 2026, about 09:56 IST, with the market open. Nifty spot was about 25,971. Each change is the current OI minus the OI at the 7 Dec close, for the 15 Dec 2026 expiry. […]

      Calls, biggest OI additions | STRIKE | OI NOW | CHANGE
      26000 | 3,875,105 | +1,223,040
      25900 | 2,132,260 | +553,995
      26400 | 2,229,955 | +528,190
      […]
    caption: "An excerpt from slash.markets on live data through Kite, 8 Dec 2026 at about 09:56 IST; […] marks our cuts. The figures are units, 65 to a contract: each change equals NSE's change in open interest as on 09:56:49 times 65."
    dataDate: 2026-12-08
  # From /guides/nifty-pcr-max-pain. Matches NSE's option chain as on 09:59:59 over the 41 strikes it names.
  - prompt: "PCR by OI and by volume, and max pain, for the 15 Dec expiry, now, with the time of your data."
    output: |-
      NIFTY, 15 Dec 2026 weekly expiry. I assumed NIFTY because you didn't name an underlying. Data is as of 8 Dec 2026, 10:00 IST, with the market open. The NIFTY spot was 25,976.65.

      MEASURE | VALUE
      PCR by OI | 0.87 (puts 3.71 cr, calls 4.27 cr)
      PCR by volume | 1.00 (puts 4.854 cr, calls 4.856 cr)
      Max pain | 25,900
      Range: the figures cover the 41 strikes from 25,000 to 27,000. […]
      Max pain and PCR describe positioning. They don't predict where NIFTY will settle.
    caption: "An excerpt from the answer in slash.markets on 8 December 2026 at about 10:00 am IST, logged in with Kite; […] marks our cuts. Over its 41 strikes the figures match NSE's option chain as on 09:59:59."
    dataDate: 2026-12-08
  # From /guides/nifty-open-interest-chart. Each level matches NSE's F&O results file for 7 Dec 2026.
  - prompt: "Draw the Nifty open interest chart by strike for the 8 Dec 2026 expiry at today's close: call and put OI in contracts, and the change since the 4 Dec close. Which strikes added the most?"
    image: "../../assets/guides/nifty-open-interest-chart/slash-markets-oi-key-levels.png"
    imageAlt: "The answer's Key levels card in slash.markets for NIFTY, 1D: biggest call wall at 26,000, current price 25,921.2, max pain 25,800 and biggest put OI at 25,700."
    caption: "slash.markets, 7 December 2026 at about 7:43 pm IST, logged in with Kite, with the market closed: the Key levels card from its answer. Each level matches NSE's F&O results file for 7 December."
    dataDate: 2026-12-07
limits:
  - "Without a Kite login, the data is delayed by {data.delayMinutes} minutes, so a reading can trail the exchange's page. Each answer gives the time of its data."
  - "Open interest, PCR and max pain describe positioning. Traders read them as levels; slash.markets shows the numbers, not what to trade."
  - "An answer may cover only the strikes near the money. Ask for every strike, or name the range, when the far strikes matter."
faqs:
  - q: "Can slash.markets read the Nifty option chain?"
    a: "Yes. Ask about an NSE expiry in plain words and it works out {analytics.optionChain} from the option chain, then shows the answer with the time of its data. With a Kite login the data is live."
  - q: "Is the open interest in contracts or units?"
    a: "It says which in each answer. Its figures are often in units, while NSE's option chain counts contracts; divide units by the lot size to compare them. Ask for contracts if you want to match NSE's page."
  - q: "Does slash.markets tell me which strike to trade?"
    a: "No. It shows open interest, PCR and max pain as numbers and readings, never what to buy or sell. slash.markets is not registered with SEBI as an investment adviser or research analyst."
next: alerts
publishedAt: 2026-12-16
draft: false
signoff: { by: "Mandar", on: 2026-12-21 }
---
