# BVI portal maintenance
- Existing repository scottamcintire/bvi2027; GitHub Pages main /docs. Keep mobile-first, simple headings, approved visual design.
- Update daily-plan.json for captain's daily details, trip-source.json for menus, route-inline.svg for route; run python3 build.py, which invokes enhance_guest.py. Review generated changes. Direct HTML edits may be overwritten; keep sources aligned.
- Keep docs/preferences-config.js endpoint, guest.js, preferences.js, guest.css, preferences.css and PWA manifest/icons intact. Never publish backend source, booking codes, passports, tokens, or response data. Do not remove noindex directives.
- docs/portal-config.js controls current homepage phase. Retain yacht section at top. No charter pricing links.
- Use targeted changes, no redesign or dependencies without approval. Check mobile, navigation, daily plans and login/form regressions. Review diff, then commit and push approved changes. See README.md for setup and limitations.
