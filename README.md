# Lyari Open Map

Residents of Lyari, Karachi report water, sewerage and electricity problems for their own street in three taps, with no name or phone number. The map shows the totals street by street, next to 12 researched issues that each list their news sources, who is responsible and what could fix them.

**Live map:** https://tajbellucci.github.io/lyari-3d-map/
**Report your street:** https://tajbellucci.github.io/lyari-3d-map/report/

## How reporting works

1. Tap the link (it works on any phone browser, no app, no account).
2. Pick the problem: no water, sewerage overflow or no electricity. A "fixed" button records when supply comes back.
3. Pick how long, then the area. The street or a nearby landmark is optional, because some areas have no street numbers. A photo is optional, and only for sewerage.

Privacy rules:

- No names, phone numbers or house numbers are asked for.
- A street appears on the public map only once 3 or more people report it.
- Photos are never shown on the map.
- One report per phone, per problem, per day.

Reports go to a private Google Sheet through a small Google Apps Script (`apps-script/`). Setup steps are in `apps-script/SETUP.md`. Until it is connected, the report page runs in test mode and sends nothing.

## Features

- 3D map (MapLibre GL) with Urdu and English (Ctrl+L) and light/dark mode (Ctrl+D)
- Community reports layer: dots by area and problem, sized by number of reports
- 12 researched issues with sources, responsible offices and proposed fixes
- Lyari Transformation Project tracker (`lyari-transformation.html`)

## Project structure

```
index.html            map
report/index.html     3-tap report page (Urdu first)
config.js             report settings (web app address, street threshold)
mohallas.js           areas residents can pick
reports-layer.js      community reports layer on the map
issues-data.js        researched issues and their sources
app.js, styles.css    map logic and styles
apps-script/          Google Apps Script for the private Sheet
```

## Data sources

- Researched issues: news reports and official announcements, listed inside each issue.
- Population: 949,878 (2023 census).
- Community reports: residents, through the report page.

## License

MIT
