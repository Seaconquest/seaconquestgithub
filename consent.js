/* Analytics, asks first in Europe.
   Visitors in Europe: Google Analytics loads only after they accept.
   Everyone else: it loads right away, as before.
   Europe is judged from the browser's time zone (nothing is sent anywhere)
   or from a link that belongs to a European campaign (utm_campaign=eu-...). */
(function () {
  var ID = 'G-DNVWHKZCNN', KEY = 'zonerevive-analytics-choice', loaded = false;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };

  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function inEurope() {
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (/^Europe\//.test(tz)) return true;
    if (/^(Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe|Faeroe)|Arctic\/Longyearbyen|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|GB|Eire|Iceland|Poland|Portugal|CET|EET|MET|WET)$/.test(tz)) return true;
    return /[?&]utm_campaign=eu-/.test(location.search) || getChoice() !== null;
  }

  function loadAnalytics() {
    window['ga-disable-' + ID] = false;
    if (loaded) return;
    loaded = true;
    gtag('js', new Date());
    gtag('config', ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  function clearAnalytics() {
    window['ga-disable-' + ID] = true;
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) {
        ['', ';domain=' + host, ';domain=.' + host].forEach(function (d) {
          document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d;
        });
      }
    });
  }

  if (!inEurope()) { loadAnalytics(); return; }
  if (getChoice() === 'yes') loadAnalytics(); else window['ga-disable-' + ID] = true;

  function showBanner() {
    if (document.getElementById('consent')) return;
    var b = document.createElement('div');
    b.id = 'consent';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'Cookie choice');
    b.innerHTML =
      '<style>#consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:100;max-width:560px;margin:0 auto;' +
      'background:#2c1a10;color:#fbf5ea;border:1px solid rgba(255,255,255,.25);border-radius:12px;' +
      'padding:16px 18px;box-shadow:0 8px 30px rgba(0,0,0,.5);font-size:15px;line-height:1.5}' +
      '#consent p{margin:0 0 12px}#consent .cc{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '#consent button{font:inherit;font-weight:700;min-height:44px;border-radius:8px;cursor:pointer;' +
      'background:transparent;color:inherit;border:1px solid #d3dcc3}' +
      '#consent button:hover{background:rgba(255,210,31,.18)}</style>' +
      '<p>May we use Google Analytics cookies to count visits to this site? It works the same if you say no. ' +
      '<a href="/privacy-policy">Privacy</a></p>' +
      '<div class="cc"><button type="button" data-c="no">No, thanks</button><button type="button" data-c="yes">Yes, allow</button></div>';
    b.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      setChoice(c);
      if (c === 'yes') loadAnalytics(); else clearAnalytics();
      b.remove();
    });
    document.body.appendChild(b);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.querySelector('.fnav');
    if (nav) {
      var a = document.createElement('a');
      a.href = '#';
      a.textContent = 'Cookie choice';
      a.addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
      nav.appendChild(a);
    }
    if (getChoice() === null) showBanner();
  });
})();
