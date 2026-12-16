---
# T30, 16 Dec 2026: the content team's draft. Kite is the one live connection (facts.json). The login steps wait for the
# slash.markets team to confirm them, so the page shows a placeholder and can't go live before then.
integration: "kite"
title: "slash.markets with Zerodha Kite: live data, read-only"
seoTitle: "Works with Zerodha Kite · slash.markets"
description: "Log in to slash.markets with your Zerodha account through Kite for live data, BSE and MCX. It reads your holdings and positions, and never places orders."
answer: "Yes. With {kite.account} and a Kite login, slash.markets reads live market data, {kite.data}. It {kite.access}. Without the login, data is delayed by {data.delayMinutes} minutes."
points:
  - "Live data in place of data delayed by {data.delayMinutes} minutes."
  - "BSE and MCX, which the delayed feed doesn't cover."
  - "Read-only: it {kite.access}."
  - "Your Kite session ends at {kite.logout} each day; log in again to keep live data."
stepsNeed: "The Kite login steps as the app shows them today, confirmed by the slash.markets team."
askFirst:
  - "For the 15 Dec 2026 Nifty expiry, right now: which five call and five put strikes have added the most open interest since yesterday's close? Give each change in contracts and the time of your data."
  - "When do the current MCX crude oil and gold futures expire? Give the dates and the days left."
  - "What are the lot sizes for Nifty, Bank Nifty, Finnifty and Sensex options right now, and do the January 2027 contracts use the same lot sizes?"
troubleshooting:
  - problem: "Live data stopped in the morning"
    fix: "Your Kite session ends at {kite.logout} each day. Log in with Kite again, and the data is live again."
  - problem: "A watch paused"
    fix: "A watch pauses when your Zerodha session ends. Log in with Kite again and it checks again."
  - problem: "BSE or MCX data is missing"
    fix: "The delayed feed covers {data.exchanges} only. Log in with Kite for BSE and MCX."
faqs:
  - q: "Can slash.markets place orders in my Zerodha account?"
    a: "No. With a Kite login, slash.markets {kite.access}. Any order is yours to place in Kite."
  - q: "Do I need a paid Zerodha plan?"
    a: "No. You need {kite.account}. slash.markets uses your Kite login for live data and for BSE and MCX."
  - q: "Why do I have to log in with Kite every day?"
    a: "Your Kite session ends at {kite.logout} each day. Log in again to keep live data, and to keep your watches checking."
publishedAt: 2026-12-16
draft: true
---
