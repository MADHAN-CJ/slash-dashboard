/* slash.markets landing page: the app's homepage (app.slash.markets), served static.
   hero.js, sections.js and the CSS are verbatim copies of slash-kite-eve-agent lib/v2/home + styles/v2.
   Only sign-up/sign-in differ: the sheet lives in the app, so every gate hands the visitor over
   with ?auth=signin|signup, and the app opens that sheet on load (or goes straight to the chat
   when a session already exists). */
import { homeScope } from './scope.js';
import { mountHero } from './hero.js';
import { mountSections } from './sections.js';

const PROD_APP = 'https://app.slash.markets/';
/* Local testing: served from localhost, hand over to the app's dev server instead of production. */
export const APP_URL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:3000/' : PROD_APP;
export const SIGN_IN_URL = APP_URL + '?auth=signin';
export const SIGN_UP_URL = APP_URL + '?auth=signup';
if (APP_URL !== PROD_APP)
  for (const a of document.querySelectorAll(`a[href^="${PROD_APP}"]`)) a.href = APP_URL + a.getAttribute('href').slice(PROD_APP.length);

const root = document.getElementById('home');
const scope = homeScope();
const hero = mountHero(root, scope);
mountSections(root, scope);

/* Typed question: the sample questions run here, exactly as in the app for a visitor without a
   session; your own question gates on sign-up, which happens in the app. */
const { $, Q, ORDER } = hero;
const sampleRun = hero.getSubmit();
const submit = () => {
  const v = $('#q').value.trim();
  if (!v) return;
  const isSample = ORDER.some((k) => Q[k].q.toLowerCase() === v.toLowerCase());
  if (isSample) return sampleRun();
  window.location.assign(SIGN_UP_URL);
};
hero.setSubmit(submit);
$('#go').onclick = submit;
