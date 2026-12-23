// Enter in the search form never reloads the page (the CSP blocks an inline onsubmit).
document.querySelector('form.ask').addEventListener('submit', function (e) { e.preventDefault(); });
