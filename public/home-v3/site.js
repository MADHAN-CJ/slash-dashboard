// The search form never reloads the page (the CSP blocks an inline onsubmit); Enter goes to sign-up.
document.querySelector('form.ask').addEventListener('submit', function (e) { e.preventDefault(); });
document.getElementById('hero-question').addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); location.href = 'https://app.slash.markets/?auth=signup'; }
});
