# Lyari Open Map: share bundle

## The links

Each link ends with a tag (`ref`) so the Sheet shows which post brought each report. Nothing personal is in the tag.

| Where | Link |
|---|---|
| TikTok bio | https://tajbellucci.github.io/lyari-3d-map/report/?ref=tiktok |
| Facebook post | https://tajbellucci.github.io/lyari-3d-map/report/?ref=fb |
| WhatsApp groups | https://tajbellucci.github.io/lyari-3d-map/report/?ref=wa |
| The map itself | https://tajbellucci.github.io/lyari-3d-map/?ref=map |
| Map in English (for AISS, partners) | https://tajbellucci.github.io/lyari-3d-map/?lang=en |

Share the report link with residents. Share the map link when you want people to see the totals. The map has its own report button, so either one works.

## Captions (Urdu, edit freely)

**TikTok (link goes in the bio, TikTok does not open links in captions)**

لیاری میں پانی، گٹر یا بجلی کا مسئلہ ہے؟ تین بٹن دبائیں اور اپنے علاقے کا مسئلہ لیاری اوپن میپ پر لائیں۔ نام یا فون نمبر نہیں پوچھا جاتا۔ لنک بائیو میں ہے۔

**Facebook**

لیاری کے ہر علاقے کا پانی، گٹر اور بجلی کا مسئلہ اب ایک نقشے پر۔
آپ کے علاقے میں کیا مسئلہ ہے؟ ایک منٹ میں بتائیں، نام یا فون نمبر کے بغیر:
https://tajbellucci.github.io/lyari-3d-map/report/?ref=fb
جتنے زیادہ لوگ بتائیں گے، اتنی مضبوط آواز ذمہ دار اداروں تک جائے گی۔

**WhatsApp (forward to area groups)**

اپنے علاقے کا پانی، گٹر یا بجلی کا مسئلہ ایک منٹ میں بتائیں۔ نام یا نمبر نہیں چاہیے:
https://tajbellucci.github.io/lyari-3d-map/report/?ref=wa

## Video

- **End card (last 3 seconds):** "اپنے علاقے کا مسئلہ بتائیں: لیاری اوپن میپ، لنک بائیو میں"
- **Pinned comment:** "رپورٹ کا لنک پروفائل میں ہے۔ صرف علاقہ اور مسئلہ، نام نہیں۔ جب پانی یا بجلی واپس آئے تو 'ٹھیک ہو گیا' بھی دبائیں۔"
- Electricity video first (already viral), water video next with the same link.

## Go-live steps (in order)

1. Deploy the Sheet script (`apps-script/SETUP.md`) and copy its web app address, which ends in `/exec`.
2. Paste that address into `REPORTS_URL` in `config.js`. Until then the report page is in test mode and saves nothing, so don't post the links yet.
3. Merge the `claude/lyari-open-map` branch into `master`. GitHub Pages then serves the new map and report page at the links above.
4. Send one test report from your own phone, check it appears in the Sheet, then delete that row.
5. Post the electricity video with the TikTok caption, then the Facebook and WhatsApp posts.

## Check that it works

```
npm install jsdom
node tests/e2e.js
```
