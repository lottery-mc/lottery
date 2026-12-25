/* Cookie banner for GA4 (CLAUDE.md "Cookie banner and consent").
   The head script sets the Consent Mode v2 defaults and window.nlGaOn when GA loads.
   No GA (owner flag, other host): no banner and no footer link. */
(function () {
  if (!window.nlGaOn) return;
  var KEY = 'numberlab.consent';
  var ASKED = /^(Europe\/|Arctic\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Asia\/(Nicosia|Famagusta)|Indian\/(Reunion|Mayotte)|America\/(Guadeloupe|Martinique|Cayenne|Marigot))/;

  function needsConsent() {
    try { return ASKED.test(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/'); } catch (e) { return true; }
  }
  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function dropGaCookies() {
    var host = location.hostname, parts = host.split('.'), doms = ['', host];
    for (var i = 1; i < parts.length - 1; i++) doms.push('.' + parts.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name !== '_ga' && name.indexOf('_ga_') !== 0) return;
      doms.forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }
  function choose(v, el) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    gtag('consent', 'update', { analytics_storage: v });
    if (v === 'denied') dropGaCookies();
    el.remove();
  }
  function show(focus) {
    if (document.getElementById('cookie-banner')) return;
    var el = document.createElement('div');
    el.id = 'cookie-banner';
    el.className = 'cookie-banner';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Cookie choice');
    el.innerHTML =
      '<p class="cookie-text">We use Google Analytics to count visits. It saves small cookies, with no name or contact details. ' +
      (needsConsent() ? 'Nothing is counted until you tap Accept.' : 'Tap Decline to stop it.') + '</p>' +
      '<p class="cookie-note">Change it later with Cookie settings in the footer.</p>' +
      '<div class="cookie-actions">' +
      '<button type="button" class="cookie-btn" data-v="denied">Decline</button>' +
      '<button type="button" class="cookie-btn cookie-accept" data-v="granted">Accept</button></div>';
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]');
      if (b) choose(b.getAttribute('data-v'), el);
    });
    document.body.appendChild(el);
    if (focus) el.querySelector('button').focus();
  }
  function init() {
    document.querySelectorAll('.footer-cookie').forEach(function (p) { p.hidden = false; });
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-cookie-settings]')) show(true);
    });
    var v = saved();
    if (v !== 'granted' && v !== 'denied') show(false);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
