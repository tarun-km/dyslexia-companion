# Dyslexia Companion

> A free offline Android reading and writing aid for dyslexic learners: a system-wide reading ruler, scan-and-listen with word highlighting in Indian languages, and a spelling-assist keyboard that understands phonetic misspellings.

Part of the **[Open-Source Arena](https://github.com/tarun-km/opensource-arena)**: free, open-source tools that help disabled people live independently. Read [why this exists](ABOUT.md).

Status: **Build**: a real gap remains, and this project designs and builds the answer.

## At a glance

| Metric | Value |
|---|---|
| Problems solved | 8 |
| Highest priority | 80/125 |
| Average severity / reach / feasibility | 3.2 / 4.4 / 4.0 (out of 5) |
| How well existing tools cover it | 2.8/5 on average (lower = bigger gap) |
| People it serves | Dyslexia |
| India-specific problems | 3 of 8 |
| Estimated effort for v1 | L (3+ months) |
| Problems backed by published sources | 8 of 8 (16 citations) |

## Run the MVP

The first version is a web app in [`web/`](web). It needs [Node.js](https://nodejs.org) 20 or newer to serve it, and nothing to install.

```
git clone -b mvp-v1 https://github.com/tarun-km/dyslexia-companion.git
cd dyslexia-companion
node tools/serve.mjs
```

Open <http://localhost:8080> in Chrome or Edge. Demo pages in eight languages are included, and "Try with a sample photo" runs a real scan.

Run the tests:

```
node --test
```

To use it on a phone, put the `web/` folder on any https host. Offline use and sharing from other apps need https.

| Setup | Home | Reader | Word card |
|---|---|---|---|
| ![Choosing a language in Hindi](docs/screenshots/01-setup-language.png) | ![Home screen with a large Scan a page button](docs/screenshots/03-home.png) | ![Hindi page with one word highlighted and other lines dimmed](docs/screenshots/04-reader.png) | ![A Hindi word split into its parts](docs/screenshots/05-word-card.png) |

| Scan | Write | Settings | Page colour |
|---|---|---|---|
| ![A photo being read](docs/screenshots/06-scan.png) | ![A message with spelling suggestions](docs/screenshots/07-write.png) | ![Letter size and spacing controls](docs/screenshots/08-settings.png) | ![Choosing a page colour in Hindi](docs/screenshots/02-setup-colour.png) |

### What works

- Scan a photo or screenshot in Hindi, Marathi, Tamil, Telugu, Bengali, Kannada, Gujarati or English, on the device.
- Hear it with each word highlighted, and a ruler that follows. Without a voice, the words light up silently.
- Tap a word to see its parts, compare it with the photo, or fix it.
- Spelling help for English and common Hinglish, a check for mixed-up words, and listen before you share.
- Offline after the first visit. Scanning needs one tap in Settings to save its files (about 6 MB for each language).

### What is mock or DRAFT

- The sample photos are drawn by computer, not taken with a camera.
- Hindi, Marathi and Tamil interface text, all sample pages, the Hinglish list, the confusion rules and the word meanings are **DRAFT**. No native speaker or special educator has checked them.

### What is not built yet

- The ruler over other apps, the spelling keyboard and an installable Android app. [`app/`](app) holds only tested ruler maths ([details](docs/SLICE_1.md)).
- PDF files, handwriting, and spelling help in Indian scripts.

### What has been measured, and what has not

| Check | Result |
|---|---|
| Scan accuracy, one clean computer-made page each | English, Hindi, Marathi: all words right. Tamil: 97%. Telugu, Bengali, Kannada, Gujarati: not measured |
| Intended word in the top 4 suggestions, Holbrook corpus (944 school-age errors) | 69%, against 62% for ordinary typo matching |
| Same, Birkbeck corpus (738-error sample; scoring was tuned on this corpus) | 68%, against 47% |

**Not tested:** real photos of textbooks, any real phone, Indian-language voices (only an English Windows voice was checked), comparison with Gboard, screen readers, and dyslexic users. The [success goals](#how-we-will-know-it-works) are still goals.

Design notes: [problem](docs/mvp/01-problem.md), [what exists](docs/mvp/02-landscape.md), [solution](docs/mvp/03-solution.md). Third-party parts: [THIRD_PARTY.md](THIRD_PARTY.md).

## Who it is for

A 12-year-old dyslexic student in a tier-2 Indian city (Hindi/Marathi/Tamil medium) on an 8,000-rupee Android phone shared with a parent, with no school licence for Read&Write or Ghotit.

## The one job it must do flawlessly

Let the learner point at any printed or on-screen text (textbook page, worksheet, WhatsApp message, PDF) and get it read aloud in the right Indian language with the current word highlighted and everything else dimmed.

## Version 1

- Reading ruler / line-focus overlay as an Android accessibility service (works over any app, PDF and e-reader), with adjustable tint and spacing
- Scan-and-listen: camera or gallery photo to on-device OCR to offline TTS with word highlighting (Hindi, Marathi, Tamil, Telugu, Bengali, Kannada, Gujarati + English)
- Spelling-assist keyboard layer: suggests corrections for phonetic and dyslexic-pattern misspellings (English and romanised Hindi first), with listen-back of the typed sentence
- One-time reading profile wizard (font size, spacing, tint, voice speed) stored locally and applied to the ruler and reader
- Fully offline after first model download; no account, no cloud upload of children's text

**Also proposed for related problems** (candidates for later versions):

- Curated dyslexic confusion pairs from public error corpora
- Contributed LanguageTool rules and tests
- Self-hosted or on-device server profile
- Plain-language, chunked explanations
- Integration in the companion keyboard and a browser extension

**Deliberately not in v1:**

- Cloud summarisation
- Native Indic-script grammar correction beyond basic spelling
- iOS
- Diagnosis or screening
- Browser extension

## Usability bar (non-negotiable)

- Works offline on 2-3 GB RAM Android 9+ phones
- Hindi/Marathi/Tamil UI and voice, no English needed to set up
- Setup in under 3 minutes by the child with a parent, no sighted/IT help
- No ads, no account, text never leaves the phone
- Large touch targets; one-tap floating button

## How we will know it works

Success is measured with real users, not demos:

- 8 of 10 first-time dyslexic students (age 10-16) get a photographed textbook paragraph read with correct highlighting within 3 minutes unaided
- OCR+TTS word accuracy of at least 95 percent on printed NCERT Hindi and Marathi pages
- At least 6 of 10 users keep the ruler on after 2 weeks
- Spelling assist fixes at least 70 percent of a dyslexic-error test set that Gboard misses

## Why people will use it

Select to Speak, Lens and Immersive Reader each cover a slice, but none gives a ruler plus scan-and-highlight plus phonetic spelling help in one free, offline, Indic-first app; Read&Write and Ghotit are paid and English-led.

## What exists today, and the gap

| Problem | Best existing solution | Covers it | What is still missing |
|---|---|---:|---|
| LRN-041 Assistive tech for SLD unaffordable in low-income settings | Free: Select to Speak, Lens, Read Along, Edge Immersive Reader, NVDA, OpenDyslexic (Latin only); paid: Read&Write, Ghotit, Kurzweil | 3/5 | Free pieces are scattered and unknown to families; no single offline Indic-first bundle for low-end Android. |
| LRN-015 Losing place when reading long lines of text | Microsoft Immersive Reader line focus (Edge, Word, OneNote), browser ruler extensions; no system-wide Android equivalent that I could verify | 2/5 | Line focus exists only in specific apps; nothing system-wide on Android over PDFs, WhatsApp and e-readers. |
| LRN-004 Dyslexic misspellings defeat spellcheck and autocorrect | Gboard/phone autocorrect (free), Grammarly free (English, cloud), Microsoft Editor (free tier), Ghotit (paid, English-led) | 2/5 | None of the free tools model phonetic dyslexic misspellings; nothing offline for Hinglish or Indic. |
| LRN-001 Social media posting without embarrassing errors | Gboard, Grammarly keyboard (free tier, English only, cloud) | 3/5 | Same phonetic-misspelling gap; nothing ties spelling help to listen-back before posting. |
| LRN-033 Real-word errors slip past all grammar checkers | Grammarly free (basic), LanguageTool (open source, free), Microsoft Editor | 3/5 | Context-aware real-word detection is limited in free tiers; LanguageTool lacks dyslexia-specific confusion sets. |
| LRN-052 Inaccessible textbooks and scanned PDFs | Sugamya Pustakalaya (free for registered print-disabled users, many languages, DAISY), Google Lens, Bookshare/Learning Ally (restricted outside their countries) | 3/5 | Registration through DFI member organisations is a barrier; current state textbooks and worksheets are often missing; Indic OCR on photos is uneven. |
| LRN-053 Indian-language TTS unusable for dyslexic learners | Google TTS with Select to Speak (Indic voices), Edge/Immersive Reader Hindi, Tamil, Telugu read-aloud, Google Read Along (kids stories; Hindi, Bengali, Marathi, Tamil, Telugu, Urdu), AI4Bharat/IIT-Madras Indic TTS | 3/5 | No reader that lets a learner read their own textbook with synced highlighting and a ruler in Indic scripts offline. |
| LRN-010 No per-user reading preferences across apps | Android font/display size, Chrome Reading Mode and Edge Immersive Reader (per app), BeeLine/Dark Reader (browser only) | 3/5 | Preferences do not follow the user across apps; OpenDyslexic is Latin-only (from my knowledge) and no Indic equivalent exists. |

We only build where a real gap remains. If you know a free, working solution we missed, please open an issue: we would rather point people to it than duplicate it.

## Problems this project solves

Each row is also an open issue you can pick up.

| ID | Problem | Group | Severity | Reach | Feasibility | Priority | Existing solution covers it | Verdict |
|---|---|---|---:|---:|---:|---:|---:|---|
| [LRN-041](docs/problems/LRN-041.md) | Assistive tech for SLD unaffordable in low-income settings | Dyslexia | 4/5 | 5/5 | 4/5 | **80**/125 | 3/5 | Build |
| [LRN-015](docs/problems/LRN-015.md) | Losing place when reading long lines of text | Dyslexia | 3/5 | 5/5 | 5/5 | **75**/125 | 2/5 | Build |
| [LRN-004](docs/problems/LRN-004.md) | Dyslexic misspellings defeat spellcheck and autocorrect | Dyslexia | 3/5 | 5/5 | 4/5 | **60**/125 | 2/5 | Build |
| [LRN-001](docs/problems/LRN-001.md) | Social media posting without embarrassing errors | Dyslexia | 3/5 | 4/5 | 4/5 | **48**/125 | 3/5 | Build |
| [LRN-033](docs/problems/LRN-033.md) | Real-word errors slip past all grammar checkers | Dyslexia | 3/5 | 4/5 | 4/5 | **48**/125 | 3/5 | Upstream contribution |
| [LRN-052](docs/problems/LRN-052.md) | Inaccessible textbooks and scanned PDFs | Dyslexia | 4/5 | 4/5 | 3/5 | **48**/125 | 3/5 | Build |
| [LRN-053](docs/problems/LRN-053.md) | Indian-language TTS unusable for dyslexic learners | Dyslexia | 4/5 | 4/5 | 3/5 | **48**/125 | 3/5 | Build |
| [LRN-010](docs/problems/LRN-010.md) | No per-user reading preferences across apps | Dyslexia | 2/5 | 4/5 | 5/5 | **40**/125 | 3/5 | Build |

Scores are 1 to 5 and are researcher judgements, not measurements. Priority = severity x reach x feasibility (max 125).

## How it reaches people

Play Store and F-Droid; distribute through dyslexia NGOs and special-educator networks, resource rooms; teacher WhatsApp forwards with a 2-minute video.

## Technical direction

Kotlin Android; AccessibilityService overlay; Tesseract (Indic traineddata) or comparable on-device OCR; Piper / AI4Bharat Indic TTS / eSpeak NG fallback and system Google TTS; keyboard layer forked from HeliBoard or AnySoftKeyboard; SymSpell + phonetic indexing (custom for Hinglish); LanguageTool for English rules.

**Builds on or contributes to:**

- Tesseract OCR
- Piper TTS
- AI4Bharat Indic TTS/ASR
- eSpeak NG
- HeliBoard
- AnySoftKeyboard
- LanguageTool
- OpenDyslexic (Latin only)
- SymSpell

## Risks

Accessibility-service overlays are fragile across OEM skins; Indic OCR quality on photographed pages; phonetic spelling correction for romanised Hindi has little training data; scope creep into three apps.

## Validate with

Dyslexic school students and their special educators via an NGO centre; adult dyslexic college students; 3 Hindi/Marathi/Tamil-medium schools.

## Citations

1. <https://www.readspeaker.com/blog/best-tts-students-dyslexia-higher-education/>
2. <https://blogs.microsoft.com/accessibility/assistive-technology-helps-workers-with-dyslexia-on-the-job/>
3. <https://support.microsoft.com/en-us/education/languages-and-products-supported-by-immersive-reader>
4. <https://readalong.google/intl/en_in/fln/>
5. <https://api.abilitynet.org.uk/how-to-read-selected-text-aloud-using-select-to-speak-in-android-16>
6. <https://www.understood.org/en/articles/dyslexia-in-adults>
7. <https://link.springer.com/article/10.1007/s10664-018-9649-y>
8. <https://www.understood.org/en/articles/6-surprising-ways-dyslexia-affects-me-as-a-young-adult.md>
9. <https://medium.com/@GiaBiaDesign/a-dyslexics-experience-fixing-spellcheck-a-ux-case-study-760e743cb84a>
10. <https://arxiv.org/pdf/2604.01853>
11. <https://research.facebook.com/file/973968633385164/im-never-happy-with-what-i-write-challenges-and-strategies-of-people-with-dyslexia-on-social-media.pdf>
12. <https://sugamyapustakalaya.org.in/gettingStartedLink.action>
13. <https://arxiv.org/pdf/2510.04750.pdf>
14. <https://www.iitm.ac.in/donlab/>
15. <https://learn.microsoft.com/en-us/azure/ai-services/immersive-reader/language-support>
16. <https://gov.uk/government/publications/understanding-disabilities-and-impairments-user-profiles/simone-dyslexic-user>

Market context for assistive technology (prices, market sizes, WHO access figures) is in the hub: [market-context.md](https://github.com/tarun-km/opensource-arena/blob/main/research/market-context.md).

## Contributing

Everyone is welcome: fork this repo, create your own branch, and send a pull request. I am open to changes to anything here, including the scope and the design, as long as it serves the people this is for. If you live with the disability this project serves, your feedback matters most. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).

## Disclaimer

This project is an early MVP that has not been tested with its users. The problem statements were researched with AI-assisted web research; unsourced entries and verdicts about existing tools are researcher judgement and may be wrong. It is not a medical device or an emergency service, and nothing here should be relied on for health or safety until it has been tested with real users and qualified professionals. Product names mentioned belong to their owners. Full disclaimer: [ABOUT.md](ABOUT.md#disclaimer-these-projects-belong-to-everyone).

## Licence

[MIT](LICENSE). Free for everyone, forever.
