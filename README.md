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

- Phone-first 3D map (MapLibre GL), Urdu first, with one English button
- One big "report your area" button, and totals for water, sewerage, electricity and fixed
- Areas tab: every area with its counts, bill-paid count and busiest streets (tap to fly there)
- Issues tab: 12 researched issues, each with who is responsible, the demand and its sources
- Share button (phone share sheet, or WhatsApp)
- Still works as lists if the map can't load on a slow phone
- `?demo=1` shows clearly labelled sample numbers, `?lang=en` opens in English, `?ref=tiktok` tags where visitors came from
- Lyari Transformation Project tracker (`lyari-transformation.html`)

## Project structure

```
index.html            map
report/index.html     3-tap report page (Urdu first)
config.js             report settings (web app address, street threshold)
mohallas.js           areas residents can pick
issues-data.js        researched issues and their sources
app.js, styles.css    map, lists, counts and share
apps-script/          Google Apps Script for the private Sheet
tests/e2e.js          report page -> Sheet script -> map, end to end
SHARE.md              links, captions and go-live steps
```

## Testing

```
npm install jsdom
node tests/e2e.js
```

The test sends reports through the real report page into a copy of the Sheet script, then checks that the map shows them.

## Data sources

- Researched issues: news reports and official announcements, listed inside each issue.
- Population: 949,878 (2023 census).
- Community reports: residents, through the report page.

## License

MIT
