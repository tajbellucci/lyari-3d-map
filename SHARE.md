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

---

# Water video bundle (17 Dec 2026)

The water documentary goes out first, then the report link, in the same post. People watch the video, then get one clear thing to do.

## Before you post (in this order)

1. **Connect the Sheet.** The report page is still in test mode, so reports from the water video would be lost. Deploy the Sheet script, paste its `/exec` address into `REPORTS_URL` in `config.js`, and send one test report.
2. **Fix the script lines that the sources don't support** (table below), then re-render the video.
3. **Post the video as a video file**, not as a link to another site, so it plays in the chat or feed.

## Script lines to fix (checked 17 Dec 2026)

| Line | Now | What the source says | Suggested line |
|---|---|---|---|
| 1 | لیاری کے بالکل قریب | Lasbela Bridge is over the Lyari River, in Liaquatabad Town. The reports don't mention Lyari. | 8 مئی 2026۔ لیاری ندی پر، لسبیلہ پل کے نیچے۔ |
| 2 | یہ لیاری کا پانی تھا۔ | No report says the stolen water was Lyari's share. | یہ کس کے حصے کا پانی تھا؟ اور یہ پہلی بار نہیں تھا۔ |
| 4 | 16 نومبر 2018، واٹر بورڈ نے مانا، غیر قانونی کنکشن موجود تھے | Tribune, 15 Nov 2018: the Water Board's head told the commission it had "removed many illegal connections in Lyari". | 15 نومبر 2018۔ عدالتی کمیشن کو واٹر بورڈ نے بتایا، لیاری میں کئی غیر قانونی کنکشن ہٹائے گئے۔ |
| 5 | رکن اسمبلی نے کہا، ایک مہینے سے بند، اور دوسری طرف موڑا گیا | Tribune, 26 Aug 2019: the lawmaker said Lyari's water was being diverted. The one-month shutdown is the reporter's account, not hers. | حکمران جماعت کی اپنی رکن اسمبلی نے کہا، لیاری کا پانی دوسری طرف موڑا جا رہا ہے۔ اخبار کے مطابق کئی علاقوں میں ایک مہینے سے پانی بند تھا۔ |
| 6 | 10 مئی 2025، میئر نے خود لکھا | Dawn, 23 May 2025: the mayor wrote to the chief minister about illegal water extraction from the main lines. 10 May was the inspection; the letter's date isn't given. | مئی 2025۔ میئر کراچی نے وزیر اعلیٰ کو خود لکھا، مین لائنوں سے غیر قانونی طور پر پانی نکالا جا رہا ہے۔ |
| 8 | افتتاح اسی مہینے | Daily Times, 15 Nov 2026: inauguration "during the current month", so November. Viewers in December would read "this month" as December. | افتتاح نومبر میں ہونا تھا۔ |
| 9 | اور آج پھر ایک نیا وعدہ | Dawn, 12 Dec 2026: the ruling party's chairman told the mayor to put Lyari first for water. | 12 دسمبر 2026۔ پھر ایک نیا حکم: لیاری کو پانی میں ترجیح۔ |

Lines 3 (2002), 7, 8 (Dawn) and 10 match their sources.

### Two more fixes from the 17 Dec audit

- **Keep it non-partisan.** You want the campaign not to look aimed at one party. "حکمران جماعت کی اپنی رکن اسمبلی" (line 5) and a ruling party chairman's order (line 9) both point at one party. Suggested: "اسی علاقے کی اپنی رکن اسمبلی نے کہا" in line 5, and "12 دسمبر 2026۔ پھر ایک نیا حکم: لیاری کو پانی میں ترجیح۔" in line 9 with no one named.
- **Say that AI helped make it.** The voice is an ElevenLabs AI voice and the pictures are drawn sketches. Add one line to the disclaimer card: "آواز اور خاکے AI کی مدد سے بنائے گئے ہیں۔" Viewers trust it more when nothing is hidden, and it shows responsible AI use for your applications.

## Give people something back every week

People keep reporting when they see their reports used. Each Friday, post one short result in the same groups (fill the brackets from the Sheet; no figure before it exists):

اس ہفتے لیاری اوپن میپ پر [تعداد] رپورٹیں آئیں۔ سب سے زیادہ پانی کا مسئلہ [علاقہ] میں۔ [تعداد] جگہ لوگوں نے بتایا کہ پانی واپس آ گیا۔ اپنی گلی کا حال یہاں بتائیں: https://tajbellucci.github.io/lyari-3d-map/report/?ref=weekly

You can paste the week's Sheet rows into Claude to draft this line, then check every number yourself before posting.

## Timeline (to have real results for AISS by 25 Jan 2027)

| By | Step |
|---|---|
| 21 Dec | Connect the Sheet and send one test report |
| 23 Dec | Post the corrected water video with the report link |
| 26 Dec, 2 Jan, 9 Jan, 16 Jan | Weekly result post in the same groups |
| About 1 Jan | Re-share the electricity video with the same link |
| 20 Jan | Freeze a copy of the map for the application (below) |

## Freeze a copy for applications

AISS rejects an application if a linked page changes after it is submitted, and the live map changes with every report. So link a frozen copy instead:

1. Open the Sheet's address with `?action=summary&days=365` added, and save what it shows as `summary.json`.
2. Run `sh tools/freeze.sh 2027-01-20 summary.json`, commit the new `pilot-2027-01-20` folder and push.
3. Link https://tajbellucci.github.io/lyari-3d-map/pilot-2027-01-20/ in the application. Never edit that folder again. The live map keeps working as before.

## Why people should act (use these in posts and replies)

- **Their own records show water going missing, but nobody records which streets are dry today.** A report puts your street on that record.
- **The mayor said Lyari's new line is complete.** Reports show whether water actually reached each street. When water comes, tap "پانی واپس آ گیا" so the map stays true.
- **It's safe.** No name, no phone number, no photo. A street shows on the map only after 3 reports.
- **One minute, three taps.**

## Links (water tags, so the Sheet shows which post worked)

| Where | Link |
|---|---|
| WhatsApp groups | https://tajbellucci.github.io/lyari-3d-map/report/?ref=water-wa |
| Facebook groups | https://tajbellucci.github.io/lyari-3d-map/report/?ref=water-fb |
| TikTok bio | https://tajbellucci.github.io/lyari-3d-map/report/?ref=water-tt |
| Your communities | https://tajbellucci.github.io/lyari-3d-map/report/?ref=water-comm |

## WhatsApp group text (send right after the video)

لیاری کا پانی کہاں جاتا ہے؟ یہ ویڈیو 24 سال کے سرکاری ریکارڈ دکھاتی ہے، انہی کے اپنے الفاظ میں۔

اب ہماری باری ہے۔ آپ کی گلی میں پانی آتا ہے یا نہیں؟ ایک منٹ میں بتائیں، نام یا فون نمبر نہیں چاہیے:
https://tajbellucci.github.io/lyari-3d-map/report/?ref=water-wa

میئر کے مطابق لیاری کی نئی لائن مکمل ہو چکی ہے۔ آپ کی رپورٹ بتائے گی کہ پانی واقعی پہنچا یا نہیں۔

یہ پیغام اپنے محلے کے گروپ میں آگے بھیجیں۔

## Facebook group post (with the video)

لیاری کا پانی: الزام نہیں، ان کے اپنے الفاظ

2002 میں واٹر بورڈ اور ٹاؤن انتظامیہ کے اپنے اعداد میں روزانہ 5 ملین گیلن کا فرق تھا۔ دسمبر 2026 میں پھر لیاری کو ترجیح دینے کی بات ہو رہی ہے۔

ان 24 سالوں میں کس گلی میں پانی آیا اور کس میں نہیں، اس کا کوئی عوامی ریکارڈ نہیں۔ لیاری اوپن میپ یہ ریکارڈ آپ کی مدد سے بنا رہا ہے۔

تین ٹیپ: علاقہ، مسئلہ، کب سے۔ نام اور فون نمبر نہیں پوچھا جاتا:
https://tajbellucci.github.io/lyari-3d-map/report/?ref=water-fb

جب پانی واپس آئے تو "پانی واپس آ گیا" بھی دبائیں، تاکہ نقشہ سچ بتائے۔

ذرائع پہلے کمنٹ میں ہیں۔

## First comment on Facebook (sources)

ذرائع:
- 8 جون 2002، ڈان: https://www.dawn.com/news/41659
- 15 نومبر 2018، ایکسپریس ٹریبیون: https://tribune.com.pk/story/1847417/entertainment
- 26 اگست 2019، ایکسپریس ٹریبیون: https://tribune.com.pk/story/2042179/entertainment
- 23 مئی 2025، ڈان: https://www.dawn.com/news/1912705
- 8 مئی 2026، بول نیوز: https://www.bolnews.com/pakistan/major-water-theft-network-busted-in-lasbela-area-of-karachi/
- 1 مئی 2026، ڈان: https://www.dawn.com/news/1996538
- 15 نومبر 2026، ڈیلی ٹائمز: https://dailytimes.com.pk/?p=1581539
- 12 دسمبر 2026، ڈان: https://www.dawn.com/news/2050709/bilawal-asks-mayor-wahab-to-prioritise-supply-to-karachis-water-scarce-neighbourhoods
- 14 دسمبر 2026، ایکسپریس ٹریبیون اداریہ: https://tribune.com.pk/story/2645413/unending-water-crisis

## For your communities outside Lyari

اگر آپ لیاری میں نہیں رہتے، تو یہ ویڈیو اور لنک لیاری کے کسی ایک دوست یا گروپ کو بھیج دیں۔ وہ ایک منٹ میں اپنی گلی کا حال بتا سکتے ہیں، نام کے بغیر:
https://tajbellucci.github.io/lyari-3d-map/report/?ref=water-comm

## TikTok

Caption: لیاری کا پانی کہاں جاتا ہے؟ ان کے اپنے الفاظ، 24 سال کا ریکارڈ۔ اپنی گلی کا حال بتائیں، لنک بائیو میں۔ نام نہیں پوچھا جاتا۔
Bio link: the TikTok link above.
Pinned comment: ذرائع ویڈیو کے آخر میں ہیں۔ رپورٹ کا لنک بائیو میں: علاقہ، مسئلہ، کب سے۔ نام نہیں۔

## Captions that pull in reports (19 Dec 2026)

Report link tags: `elec-fb`, `elec-wa`, `elec-tt`, `elec-comm`. The thank-you screen shares with `wa-share`.
Promise only what you will do: the weekly mohalla count post (first one Friday 26 Dec).

### 1. Facebook repost of the electricity video (main pick)
```
1 لاکھ 40 ہزار لوگوں نے یہ ویڈیو دیکھی۔
کمنٹ گم ہو جاتے ہیں، گنتی گم نہیں ہوتی۔

آج آپ کی گلی میں کتنے گھنٹے بجلی گئی؟
آدھے منٹ میں بتائیں:
https://tajbellucci.github.io/lyari-3d-map/report/?ref=elec-fb

صرف 3 ٹیپ۔ نام نہیں۔ فون نمبر نہیں۔

ہر جمعہ میں بتاؤں گا کس محلے سے سب سے زیادہ رپورٹیں آئیں۔
پہلی گنتی جمعہ 26 دسمبر کو۔ آپ کا محلہ پیچھے نہ رہے۔
```

### 2. Facebook, mohalla challenge
```
لیاری کا کون سا محلہ سب سے زیادہ اندھیرے میں ہے؟
چاکیواڑہ؟ بغدادی؟ دریا آباد؟ نوا آباد؟

اندازے نہیں، گنتی چاہیے۔
اپنی گلی کا حال یہاں بتائیں:
https://tajbellucci.github.io/lyari-3d-map/report/?ref=elec-fb

پانی نہیں آ رہا، گٹر ابل رہا ہے یا بجلی نہیں، تینوں یہاں بتا سکتے ہیں۔
جمعہ 26 دسمبر کو محلہ وار نتیجہ آئے گا۔
```

### 3. First comment (pin it)
```
رپورٹ کا لنک: https://tajbellucci.github.io/lyari-3d-map/report/?ref=elec-comm
روز کا حال بتائیں۔ ہر دن کی رپورٹ الگ گنی جاتی ہے۔
مسئلہ حل ہو جائے تو وہ بھی بتائیں۔
```

### 4. WhatsApp forward
```
آپ کی گلی میں آج بجلی، پانی یا گٹر کا کیا حال ہے؟
آدھا منٹ، 3 ٹیپ، نام نہیں:
https://tajbellucci.github.io/lyari-3d-map/report/?ref=elec-wa

اپنے محلے کے گروپ میں یہ میسج آگے بھیجیں۔ جتنے زیادہ لوگ، اتنی مضبوط آواز۔
```

### 5. TikTok caption (link in bio)
```
آپ کی گلی کتنے گھنٹے اندھیرے میں رہی؟ بایو میں لنک، 3 ٹیپ، نام نہیں۔ جمعہ کو محلہ وار گنتی۔ #لیاری #Lyari #Karachi
```
For TikTok, put `https://tajbellucci.github.io/lyari-3d-map/report/?ref=elec-tt` in the bio.

### Replying to comments
```
آپ کا مسئلہ گنتی میں شامل کریں، آدھا منٹ لگے گا: https://tajbellucci.github.io/lyari-3d-map/report/?ref=elec-comm
```

## Water video as a file, with the electricity video as proof (19 Dec 2026)

Wording note: say "on record" (date and time saved, a count anyone can check), not "legal". The reports sit in a private Sheet; that is not a legal complaint. Fill or delete the bracket before posting.

### Facebook post (upload the water video as the file)
```
لیاری میں 24 گھنٹے پانی کا مسئلہ نہیں، 24 سال کا مسئلہ ہے۔

پچھلی ویڈیو بجلی پر تھی۔ اسے 1 لاکھ 40 ہزار لوگوں نے دیکھا [اور ___ بار شیئر کیا]:
https://www.facebook.com/share/v/1ATtqUbo13/

اب پانی کی باری ہے۔ لیکن صرف دیکھنا کافی نہیں۔
کمنٹ کچھ دن میں نیچے چلے جاتے ہیں۔ رپورٹ ریکارڈ پر رہتی ہے، تاریخ اور وقت کے ساتھ۔

آپ کی گلی میں کب سے پانی نہیں آیا؟ آدھے منٹ میں بتائیں:
https://tajbellucci.github.io/lyari-3d-map/report/?ref=water-fb

صرف 3 ٹیپ۔ نام نہیں۔ فون نمبر نہیں۔
ایک شکایت نظر انداز ہو سکتی ہے، ہزار شکایتیں نہیں۔

ہر جمعہ محلہ وار گنتی، پہلی جمعہ 26 دسمبر کو۔
```

### First comment (pin it)
```
پانی، گٹر یا بجلی، اپنی گلی کا حال یہاں ریکارڈ کرائیں:
https://tajbellucci.github.io/lyari-3d-map/report/?ref=water-comm
بجلی والی ویڈیو یہاں ہے: https://www.facebook.com/share/v/1ATtqUbo13/
```

### WhatsApp (send the video file first, then this text)
```
یہ لیاری کے پانی پر نئی ویڈیو ہے۔
بجلی والی پچھلی ویڈیو 1 لاکھ 40 ہزار لوگ دیکھ چکے ہیں: https://www.facebook.com/share/v/1ATtqUbo13/

ویڈیو دیکھنے کے بعد اپنی گلی کا حال ریکارڈ کرائیں، آدھا منٹ لگے گا، نام نہیں چاہیے:
https://tajbellucci.github.io/lyari-3d-map/report/?ref=water-wa

یہ میسج اپنے محلے کے گروپ میں آگے بھیجیں۔
```

### TikTok caption (link with ?ref=water-tt in bio)
```
24 گھنٹے نہیں، 24 سال۔ آپ کی گلی میں کب سے پانی نہیں آیا؟ بایو میں لنک، 3 ٹیپ، نام نہیں۔ #لیاری #Lyari #Karachi #پانی
```

## One-week test, 19 to 30 Dec 2026 (Taj said yes, 19 Dec)

Goal: find out cheaply whether people will report. About 2 hours of your time in total.

| When | What | Time |
|---|---|---|
| By Tue 23 Dec | Post the water video as a file on Facebook with the water caption; pin the first comment | 20 min |
| Same day | Send the file and the WhatsApp text to 5 to 10 groups | 20 min |
| 23 to 26 Dec | Reply to comments with the comment reply text | 10 min a day |
| Fri 26 Dec | Open the counts page, screenshot it, post it with the weekly result text (skip if under 10 reports) | 15 min |
| Tue 30 Dec | Stop check: open the counts page with `?days=12` | 5 min |

Counts page (not linked anywhere public): https://tajbellucci.github.io/lyari-3d-map/results/
Change the window with `?days=` (default 7).

Stop rule:
- Under 30 reports by 30 Dec: stop promoting, keep the link in your bio, put the time into IELTS (10 Jan).
- 30 or more: keep going to 20 Jan, then freeze a copy for AISS (`sh tools/freeze.sh`).

What to watch in the Sheet: the `ref` column shows which post each report came from (water-fb, water-wa, wa-share and so on). Type "no" in the approved column to remove a fake report.
