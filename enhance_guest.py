from pathlib import Path
import re
D=Path(__file__).parent/'docs'
for p in D.glob('*.html'):
 s=p.read_text().replace('content="noindex,nofollow"','content="noindex,nofollow,noarchive,nosnippet"')
 if 'guest.js' not in s:
  s=s.replace('<script src="preferences.js" defer></script>','<link rel="manifest" href="manifest.webmanifest"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="stylesheet" href="guest.css"><script src="guest.js" defer></script><script src="preferences.js" defer></script>')
  s=s.replace('<body>','<body class="guest-locked">')
 if p.name=='index.html' and 'guest-greeting' not in s:
  s=s.replace('</div><section id="priority"','</div><div class="guest-greeting"><h2 data-guest-greeting></h2><button type="button" data-switch-guest>Switch user</button></div><section id="priority"',1)
 if p.name=='flights.html' and 'data-reservations' not in s:
  s=re.sub(r'<section class="card"><h2>Seating · Row 34.*?</section><section class="card"><h2>Reservations.*?</section>', '<section class="card"><h2>Outbound seating · Boeing 757</h2><div data-seat-map="outbound"></div></section><section class="card"><h2>Return seating · Boeing 757</h2><div data-seat-map="return"></div></section><section class="card"><h2>My Delta confirmations</h2><div data-reservations><p>Loading your reservations…</p></div><a class="btn secondary" href="https://www.delta.com/" target="_blank" rel="noopener noreferrer">Delta check-in ↗</a></section>',s,flags=re.S)
 if p.name=='index.html' and 'data-install-help' not in s:
  s=s.replace('<footer>','<section class="card" data-install-help><h2>Add to your home screen</h2><p>iPhone: open in Safari, tap Share, then Add to Home Screen. Open as Web App if offered.</p></section><footer>',1)
 p.write_text(s)
