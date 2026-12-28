# Step 2: What already exists

Checked on 28 December 2026 by reading each product's own page. "Not stated" means the page does not say. Judgements in the last two columns are ours. Nothing here was tested hands-on.

| Product | What its page says it does | Indian languages | Cost, offline | Does well | Falls short for our learner |
|---|---|---|---|---|---|
| [Microsoft Immersive Reader](https://support.microsoft.com/en-us/education/languages-and-products-supported-by-immersive-reader) | Read aloud, line focus, spacing, page colours, syllables, picture dictionary, translation | In Edge: read aloud for Hindi, Tamil, Telugu, Bengali, Kannada; Marathi and Gujarati get line focus and translation only. [Syllables cover none of our seven](https://learn.microsoft.com/en-us/azure/ai-services/immersive-reader/language-support) | Not stated on these pages | The best reading view; line focus | Lives inside Microsoft apps; no word splitting in Indian scripts |
| [Google Read Along](https://readalong.google/intl/en_in/fln/) | A reading buddy that listens and helps, levelled books, stars | Links to a separate list (not checked) | Free; the Android app also runs offline | Friendly practice for young children | Built around its own library, not the learner's textbook |
| [Android Select to Speak](https://support.google.com/accessibility/android/answer/7349565) | Reads selected text or text seen by the camera | Camera list names 18 languages, none of them Indian | Built in; offline not stated | Works across apps, already on the phone | No Indian-language camera reading listed; no spelling help |
| [Read&Write](https://www.everway.com/products/read-and-write-education/) (Texthelp, now Everway) | Reading aloud with two-colour highlight, screenshot reader, dictionaries, prediction, screen mask | None named | Paid plans; speech works offline on Windows and Mac | The most complete toolbox | Cost, licences, no Indian languages named |
| [Ghotit](https://www.ghotit.com/) | **Not verified:** the site refused our request. Our earlier research lists it as a paid, English-led dyslexia spell checker | Not verified | Paid (earlier research) | Built for dyslexic spelling | Cost |
| [LanguageTool](https://github.com/languagetool-org/languagetool) | Open-source grammar, style and spelling | None named in the README | Core is LGPL and can be self-hosted | Strong rules, open | Needs a server; not aimed at phonetic spelling |
| [HeliBoard](https://github.com/HeliBorg/HeliBoard) | Open-source Android keyboard with dictionaries | Not stated | GPL-3.0; never uses the internet | Private, in every app | Ordinary typo correction |
| [OpenDyslexic](https://opendyslexic.org/) | A typeface | Not stated | Free, SIL OFL | Some readers like it | Only a font |
| [Sugamya Pustakalaya](https://sugamyapustakalaya.org.in/gettingStartedLink.action) | Library of accessible (DAISY) books | Browse by language | Membership approved by a member library | Real books | Needs approval; only digitised titles |

Building blocks we use: [tesseract.js](https://github.com/naptha/tesseract.js) (Apache-2.0; its README says it does not read PDFs) and the [SymSpell](https://github.com/wolfgarbe/SymSpell) word list (MIT).

## What this tells us

- Each piece exists somewhere. No page we read offers photo scanning, word highlighting, a ruler **and** phonetic spelling help together, offline, in Indian languages.
- We should not rebuild a book library or reading practice. Read Along and Sugamya Pustakalaya do those.
- If a learner reads mostly web pages in Hindi or Tamil and has Edge, Immersive Reader may serve them better than this app today.
