# Step 3: Our feature list

"New" means none of the product pages in [02-landscape.md](02-landscape.md) mentions it. That is not proof that nobody does it.

## Must have (built in this MVP)

| Feature | Taken from | Beyond what we found |
|---|---|---|
| Photo or screenshot to text, on the device | Read&Write, Select to Speak | Hindi, Marathi, Tamil, Telugu, Bengali, Kannada, Gujarati and English, offline |
| Read aloud with the current word highlighted | Immersive Reader, Read&Write | **New:** with no voice installed, words still light up at reading pace |
| Reading ruler that follows the voice, or your finger | Immersive Reader line focus, Read&Write screen mask | |
| Size, spacing, colour, letters and speed in one profile | Immersive Reader | |
| Tap a word to see its parts | Immersive Reader syllables | **New:** splits into aksharas in seven Indian languages |
| Unsure scanned words are marked, shown beside the photo, and can be fixed | | **New** |
| Spelling help that works by sound | Ghotit's idea | **New:** Hinglish, and every suggestion can be heard first |
| Wrong-word check with short meanings | LanguageTool | Speaks up only when the nearby words make a mistake likely |
| Hear the message before sending it | Read&Write | |
| Share text or a photo from another app into this one | | **New:** the shared text is handled on the phone |
| Online voices stay off until the learner agrees | HeliBoard's privacy | **New** |
| English, Hindi, Marathi and Tamil interface; two-minute setup | | DRAFT translations |

## Next

1. Android app with the ruler over **every** app. The tested geometry in [`app/`](../../app) is the start; the overlay service is not written.
2. PDF files.
3. A consistent offline Indian-language voice through [Indic Voice](https://github.com/tarun-km/indic-voice).
4. Native-speaker review, more Hinglish, and Marathi and Tamil written in English letters.
5. Tests on photographed NCERT pages and low-end phones.

## Later

- The same spelling help inside a keyboard.
- Confusion rules offered to LanguageTool.
- Plain-language explanations, made on the device.
- Spelling help in Indian scripts.

## Not doing

Diagnosis or screening, accounts, adverts, cloud processing, or a book library.

## Choices made

- **Web app first, Android second.** It opens from a link, works offline once saved, and could be tested fully here. The cost: a web page cannot draw a ruler over other apps.
- **Look.** Pale ground, black large-radius tiles, pill controls and one lime accent, following the Veri, Luna, SugarCRM and EHR cases by RonDesignLab. No images or code were copied. Lime is used like a highlighter pen: for the word or action that matters now.
- **Letters.** Lexend by default. OpenDyslexic is offered as a preference, not a treatment.
