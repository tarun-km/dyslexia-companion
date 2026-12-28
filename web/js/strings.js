// Every word the learner sees lives here. To translate: copy the `en` block, change the text, and add the
// code to UI_LANGS in core/profile.js. Missing entries fall back to English.
//
// DRAFT: Hindi, Marathi and Tamil were written with AI help and have not been checked by native speakers.
// DRAFT: MEANINGS need review by a special educator.

export const LANG_NAMES = {
  en: 'English', hi: 'हिन्दी', mr: 'मराठी', ta: 'தமிழ்', te: 'తెలుగు', bn: 'বাংলা', kn: 'ಕನ್ನಡ', gu: 'ગુજરાતી',
};

export const STRINGS = {
  en: {
    appName: 'Dyslexia Companion', back: 'Back', close: 'Close', next: 'Next', done: 'Done', skip: 'Skip to main content',
    navRead: 'Read', navWrite: 'Write', navSettings: 'Settings', navLabel: 'Main',
    homeTitle: 'What shall we read?', scanTitle: 'Scan a page', scanHint: 'Take a photo. Hear every word.',
    gallery: 'Open a photo', paste: 'Paste text', writeTile: 'Write without worry', writeTileHint: 'Spelling help that hears what you mean',
    myPages: 'My pages', samples: 'Try a sample', samplePhoto: 'Try with a sample photo', noPages: 'Pages you read are kept here, only on this phone.',
    deletePage: 'Delete {title}', deleted: 'Deleted.', undo: 'Undo',
    pasteTitle: 'Paste text', pasteHint: 'Paste a message, homework or anything else.', pasteButton: 'Paste', pasteFail: 'Hold your finger on the box, then choose Paste.', readThis: 'Read this to me', pageLanguage: 'Language of the text',
    scanningTitle: 'Reading your photo', scanLoading: 'Getting the reader ready', scanWorking: 'Finding the words', scanCancel: 'Stop',
    scanEmpty: 'I could not find any words. Try again with more light, and hold the phone flat above the page.', scanWrongLang: 'Is the page in another language? Choose it and try again.', scanFail: 'The photo could not be read. If this is your first scan, connect to the internet once and try again.', tryAgain: 'Try again',
    unsure: 'Words with dots under them may be wrong. Tap one to check it.',
    play: 'Play', pause: 'Pause', prevSentence: 'Sentence before', nextSentence: 'Next sentence', ruler: 'Ruler', rulerUp: 'Move ruler up', rulerDown: 'Move ruler down', look: 'Look', readerArea: 'Page. Use the left and right arrow keys to move word by word, Space to play, Enter to look at a word.',
    voiceNone: 'This phone has no {lang} voice. The words will light up without sound.', voiceHelp: 'How to add a voice', voiceOnline: 'The only {lang} voice here is an online one. Using it sends your text to a company.', voiceAllow: 'Use online voice', voiceFail: 'The voice did not start. The words will light up without sound.',
    voiceHelpText: 'On Android: open Settings, search for “Text-to-speech”, open Google speech settings, choose “Install voice data”, then {lang}. Close this app and open it again.',
    finished: 'You finished the page!', readAgain: 'Read again',
    wordParts: 'Parts of the word', wordHear: 'Hear it', wordFrom: 'Read from here', wordPhoto: 'From your photo', wordFix: 'Fix this word', wordSave: 'Save',
    writeTitle: 'Write', writeLabel: 'Your message', writePlaceholder: 'Type the way it sounds. We will fix it together.', writeListen: 'Hear it', writeStop: 'Stop', writeCopy: 'Copy', writeShare: 'Share', copied: 'Copied.', copyFail: 'Could not copy. Select the text and copy it yourself.', writeExample: 'Try an example', writeClean: 'No mistakes found. Hear it once before you send it.', writeEmpty: 'Spelling help appears here as you type.', writeCount: '{n} to look at', writeCountOne: '1 to look at',
    fixSpelling: 'Did you mean', fixConfusion: 'Sounds the same. Did you mean', keepMine: 'Keep mine', hearWord: 'Hear {word}', useWord: 'Use {word}', noIdea: 'No guess for this one. Hear it, then try another way.', hinglish: 'I also write Hindi in English letters', indicNote: 'Spelling help works for English and Hinglish. For other languages, you can still hear what you wrote.',
    settingsTitle: 'My settings', setLang: 'App language', setRead: 'I mostly read', setSize: 'Letter size', setSpacing: 'Space between lines', setGap: 'Space between words', setPaper: 'Page colour', setFont: 'Letters (English only)', setRate: 'Voice speed', setRuler: 'Reading ruler', setRulerLines: 'Lines shown', setDim: 'How dark around the ruler', setBig: 'Bigger buttons and menus', setOnline: 'Allow online voices', setOnlineHint: 'Your text is sent to the voice company.', on: 'On', off: 'Off', smaller: 'Less', bigger: 'More',
    paper_cream: 'Cream', paper_white: 'White', paper_sky: 'Blue', paper_mint: 'Green', paper_peach: 'Peach', paper_night: 'Dark', font_lexend: 'Lexend', font_system: 'Phone letters', font_opendyslexic: 'OpenDyslexic',
    offlineTitle: 'Works without internet', offlineReady: '{lang} scanning is saved on this phone.', offlineGet: 'Save {lang} scanning ({mb} MB)', offlineGetting: 'Saving… {pct}%', offlineFail: 'Could not save. Check the internet and try again.', offlineInsecure: 'Saving for offline needs a secure (https) address.',
    privacy: 'Your photos and text stay on this phone. No account. No ads.', deleteAll: 'Delete all my pages', deleteAllSure: 'Tap again to delete everything', redoSetup: 'Do the setup again',
    setupLang: 'Choose your language', setupReadQ: 'What do you mostly read?', setupLook: 'Make the letters comfortable', setupColour: 'Pick a page colour', setupVoice: 'Choose a voice speed', setupHear: 'Hear the voice', setupStart: 'Start reading', setupStep: 'Step {n} of {total}',
    preview: 'The mango tree stands behind our school. In summer we sit in its shade and read.', shared: 'Shared text', scanned: 'Scanned page',
  },
  hi: {
    appName: 'Dyslexia Companion', back: 'वापस', close: 'बंद करें', next: 'आगे', done: 'हो गया', skip: 'मुख्य भाग पर जाएँ',
    navRead: 'पढ़ें', navWrite: 'लिखें', navSettings: 'सेटिंग', navLabel: 'मुख्य',
    homeTitle: 'आज क्या पढ़ें?', scanTitle: 'पन्ना स्कैन करें', scanHint: 'फ़ोटो लें। हर शब्द सुनें।',
    gallery: 'फ़ोटो खोलें', paste: 'टेक्स्ट चिपकाएँ', writeTile: 'बेफ़िक्र होकर लिखें', writeTileHint: 'वर्तनी में मदद, जो आपकी बात समझे',
    myPages: 'मेरे पन्ने', samples: 'नमूना पढ़कर देखें', samplePhoto: 'नमूना फ़ोटो से देखें', noPages: 'आपके पढ़े पन्ने यहाँ रहेंगे, सिर्फ़ इसी फ़ोन पर।',
    deletePage: '{title} हटाएँ', deleted: 'हटा दिया।', undo: 'वापस लाएँ',
    pasteTitle: 'टेक्स्ट चिपकाएँ', pasteHint: 'कोई संदेश, होमवर्क या कुछ भी चिपकाएँ।', pasteButton: 'चिपकाएँ', pasteFail: 'बॉक्स पर उँगली दबाए रखें, फिर Paste चुनें।', readThis: 'मुझे पढ़कर सुनाएँ', pageLanguage: 'टेक्स्ट की भाषा',
    scanningTitle: 'आपकी फ़ोटो पढ़ी जा रही है', scanLoading: 'तैयारी हो रही है', scanWorking: 'शब्द ढूँढे जा रहे हैं', scanCancel: 'रोकें',
    scanEmpty: 'कोई शब्द नहीं मिला। ज़्यादा रोशनी में, फ़ोन को पन्ने के ठीक ऊपर सीधा रखकर फिर कोशिश करें।', scanWrongLang: 'क्या पन्ना किसी और भाषा में है? भाषा चुनकर फिर कोशिश करें।', scanFail: 'फ़ोटो पढ़ी नहीं जा सकी। पहली बार स्कैन के लिए एक बार इंटरनेट से जुड़ें और फिर कोशिश करें।', tryAgain: 'फिर कोशिश करें',
    unsure: 'जिन शब्दों के नीचे बिंदु हैं, वे ग़लत हो सकते हैं। जाँचने के लिए छुएँ।',
    play: 'सुनें', pause: 'रुकें', prevSentence: 'पिछला वाक्य', nextSentence: 'अगला वाक्य', ruler: 'रूलर', rulerUp: 'रूलर ऊपर करें', rulerDown: 'रूलर नीचे करें', look: 'रूप', readerArea: 'पन्ना। एक-एक शब्द के लिए बाएँ-दाएँ तीर, सुनने के लिए Space, शब्द देखने के लिए Enter दबाएँ।',
    voiceNone: 'इस फ़ोन में {lang} की आवाज़ नहीं है। शब्द बिना आवाज़ के चमकेंगे।', voiceHelp: 'आवाज़ कैसे जोड़ें', voiceOnline: '{lang} की आवाज़ सिर्फ़ ऑनलाइन है। इसके लिए आपका टेक्स्ट एक कंपनी को भेजा जाएगा।', voiceAllow: 'ऑनलाइन आवाज़ चलाएँ', voiceFail: 'आवाज़ शुरू नहीं हुई। शब्द बिना आवाज़ के चमकेंगे।',
    voiceHelpText: 'Android पर: Settings खोलें, “Text-to-speech” खोजें, Google की सेटिंग खोलें, “Install voice data” और फिर {lang} चुनें। इस ऐप को बंद करके दोबारा खोलें।',
    finished: 'आपने पूरा पन्ना पढ़ लिया!', readAgain: 'फिर पढ़ें',
    wordParts: 'शब्द के हिस्से', wordHear: 'सुनें', wordFrom: 'यहाँ से पढ़ें', wordPhoto: 'आपकी फ़ोटो से', wordFix: 'यह शब्द ठीक करें', wordSave: 'सहेजें',
    writeTitle: 'लिखें', writeLabel: 'आपका संदेश', writePlaceholder: 'जैसा सुनाई दे, वैसा लिखें। हम मिलकर ठीक करेंगे।', writeListen: 'सुनें', writeStop: 'रोकें', writeCopy: 'कॉपी करें', writeShare: 'भेजें', copied: 'कॉपी हो गया।', copyFail: 'कॉपी नहीं हुआ। टेक्स्ट चुनकर खुद कॉपी करें।', writeExample: 'एक उदाहरण देखें', writeClean: 'कोई ग़लती नहीं मिली। भेजने से पहले एक बार सुन लें।', writeEmpty: 'लिखते समय वर्तनी की मदद यहाँ दिखेगी।', writeCount: '{n} शब्द देखें', writeCountOne: '1 शब्द देखें',
    fixSpelling: 'क्या आप यह लिखना चाहते थे', fixConfusion: 'सुनने में एक जैसे हैं। क्या यह सही है', keepMine: 'मेरा ही रखें', hearWord: '{word} सुनें', useWord: '{word} चुनें', noIdea: 'इसका अंदाज़ा नहीं लगा। सुनें, फिर दूसरी तरह लिखें।', hinglish: 'मैं अंग्रेज़ी अक्षरों में हिन्दी भी लिखता/लिखती हूँ', indicNote: 'वर्तनी की मदद अंग्रेज़ी और हिंग्लिश के लिए है। बाकी भाषाओं में आप अपना लिखा सुन सकते हैं।',
    settingsTitle: 'मेरी सेटिंग', setLang: 'ऐप की भाषा', setRead: 'मैं ज़्यादातर पढ़ता/पढ़ती हूँ', setSize: 'अक्षरों का आकार', setSpacing: 'पंक्तियों के बीच जगह', setGap: 'शब्दों के बीच जगह', setPaper: 'पन्ने का रंग', setFont: 'अक्षर (सिर्फ़ अंग्रेज़ी)', setRate: 'आवाज़ की गति', setRuler: 'पढ़ने का रूलर', setRulerLines: 'दिखने वाली पंक्तियाँ', setDim: 'रूलर के आसपास अँधेरा', setBig: 'बड़े बटन और मेन्यू', setOnline: 'ऑनलाइन आवाज़ की अनुमति', setOnlineHint: 'आपका टेक्स्ट आवाज़ वाली कंपनी को भेजा जाता है।', on: 'चालू', off: 'बंद', smaller: 'कम', bigger: 'ज़्यादा',
    paper_cream: 'क्रीम', paper_white: 'सफ़ेद', paper_sky: 'नीला', paper_mint: 'हरा', paper_peach: 'आड़ू', paper_night: 'गहरा', font_lexend: 'Lexend', font_system: 'फ़ोन के अक्षर', font_opendyslexic: 'OpenDyslexic',
    offlineTitle: 'बिना इंटरनेट के चलता है', offlineReady: '{lang} स्कैनिंग इस फ़ोन पर सहेजी है।', offlineGet: '{lang} स्कैनिंग सहेजें ({mb} MB)', offlineGetting: 'सहेज रहे हैं… {pct}%', offlineFail: 'सहेजा नहीं जा सका। इंटरनेट जाँचें और फिर कोशिश करें।', offlineInsecure: 'ऑफ़लाइन सहेजने के लिए सुरक्षित (https) पता चाहिए।',
    privacy: 'आपकी फ़ोटो और टेक्स्ट इसी फ़ोन पर रहते हैं। न खाता, न विज्ञापन।', deleteAll: 'मेरे सारे पन्ने हटाएँ', deleteAllSure: 'सब हटाने के लिए फिर छुएँ', redoSetup: 'सेटअप फिर से करें',
    setupLang: 'अपनी भाषा चुनें', setupReadQ: 'आप ज़्यादातर क्या पढ़ते हैं?', setupLook: 'अक्षरों को आरामदायक बनाएँ', setupColour: 'पन्ने का रंग चुनें', setupVoice: 'आवाज़ की गति चुनें', setupHear: 'आवाज़ सुनें', setupStart: 'पढ़ना शुरू करें', setupStep: 'चरण {n} / {total}',
    preview: 'हमारे स्कूल के पीछे आम का पेड़ है। गर्मी में हम उसकी छाया में बैठकर पढ़ते हैं।', shared: 'भेजा गया टेक्स्ट', scanned: 'स्कैन किया पन्ना',
  },
  mr: {
    appName: 'Dyslexia Companion', back: 'मागे', close: 'बंद करा', next: 'पुढे', done: 'झाले', skip: 'मुख्य भागाकडे जा',
    navRead: 'वाचा', navWrite: 'लिहा', navSettings: 'सेटिंग', navLabel: 'मुख्य',
    homeTitle: 'आज काय वाचूया?', scanTitle: 'पान स्कॅन करा', scanHint: 'फोटो काढा. प्रत्येक शब्द ऐका.',
    gallery: 'फोटो उघडा', paste: 'मजकूर पेस्ट करा', writeTile: 'निश्चिंत लिहा', writeTileHint: 'तुमचे म्हणणे समजणारी शुद्धलेखन मदत',
    myPages: 'माझी पाने', samples: 'नमुना वाचून पाहा', samplePhoto: 'नमुना फोटो वापरून पाहा', noPages: 'तुम्ही वाचलेली पाने इथे राहतील, फक्त याच फोनवर.',
    deletePage: '{title} काढून टाका', deleted: 'काढून टाकले.', undo: 'परत आणा',
    pasteTitle: 'मजकूर पेस्ट करा', pasteHint: 'संदेश, गृहपाठ किंवा काहीही पेस्ट करा.', pasteButton: 'पेस्ट करा', pasteFail: 'चौकटीवर बोट दाबून ठेवा आणि Paste निवडा.', readThis: 'मला वाचून दाखवा', pageLanguage: 'मजकुराची भाषा',
    scanningTitle: 'तुमचा फोटो वाचत आहे', scanLoading: 'तयारी सुरू आहे', scanWorking: 'शब्द शोधत आहे', scanCancel: 'थांबा',
    scanEmpty: 'एकही शब्द सापडला नाही. जास्त उजेडात, फोन पानावर सरळ धरून पुन्हा प्रयत्न करा.', scanWrongLang: 'पान दुसऱ्या भाषेत आहे का? भाषा निवडा आणि पुन्हा प्रयत्न करा.', scanFail: 'फोटो वाचता आला नाही. पहिल्यांदा स्कॅन करताना एकदा इंटरनेटला जोडा आणि पुन्हा प्रयत्न करा.', tryAgain: 'पुन्हा प्रयत्न करा',
    unsure: 'खाली ठिपके असलेले शब्द चुकीचे असू शकतात. तपासण्यासाठी स्पर्श करा.',
    play: 'ऐका', pause: 'थांबा', prevSentence: 'आधीचे वाक्य', nextSentence: 'पुढचे वाक्य', ruler: 'पट्टी', rulerUp: 'पट्टी वर न्या', rulerDown: 'पट्टी खाली न्या', look: 'रूप', readerArea: 'पान. एकेका शब्दासाठी डावा-उजवा बाण, ऐकण्यासाठी Space, शब्द पाहण्यासाठी Enter दाबा.',
    voiceNone: 'या फोनमध्ये {lang} आवाज नाही. शब्द आवाजाशिवाय उजळतील.', voiceHelp: 'आवाज कसा जोडायचा', voiceOnline: '{lang} आवाज फक्त ऑनलाइन आहे. त्यासाठी तुमचा मजकूर एका कंपनीकडे पाठवला जाईल.', voiceAllow: 'ऑनलाइन आवाज वापरा', voiceFail: 'आवाज सुरू झाला नाही. शब्द आवाजाशिवाय उजळतील.',
    voiceHelpText: 'Android वर: Settings उघडा, “Text-to-speech” शोधा, Google च्या सेटिंग उघडा, “Install voice data” आणि मग {lang} निवडा. हे अ‍ॅप बंद करून पुन्हा उघडा.',
    finished: 'तुम्ही पूर्ण पान वाचले!', readAgain: 'पुन्हा वाचा',
    wordParts: 'शब्दाचे भाग', wordHear: 'ऐका', wordFrom: 'इथून वाचा', wordPhoto: 'तुमच्या फोटोतून', wordFix: 'हा शब्द दुरुस्त करा', wordSave: 'जतन करा',
    writeTitle: 'लिहा', writeLabel: 'तुमचा संदेश', writePlaceholder: 'जसे ऐकू येते तसे लिहा. आपण मिळून दुरुस्त करू.', writeListen: 'ऐका', writeStop: 'थांबा', writeCopy: 'कॉपी करा', writeShare: 'पाठवा', copied: 'कॉपी झाले.', copyFail: 'कॉपी झाले नाही. मजकूर निवडून स्वतः कॉपी करा.', writeExample: 'एक उदाहरण पाहा', writeClean: 'चूक सापडली नाही. पाठवण्याआधी एकदा ऐका.', writeEmpty: 'लिहिताना शुद्धलेखनाची मदत इथे दिसेल.', writeCount: '{n} शब्द पाहा', writeCountOne: '1 शब्द पाहा',
    fixSpelling: 'तुम्हाला हे लिहायचे होते का', fixConfusion: 'ऐकायला सारखे आहेत. हे बरोबर आहे का', keepMine: 'माझेच ठेवा', hearWord: '{word} ऐका', useWord: '{word} निवडा', noIdea: 'याचा अंदाज आला नाही. ऐका आणि वेगळ्या प्रकारे लिहून पाहा.', hinglish: 'मी इंग्रजी अक्षरांत हिंदीही लिहितो/लिहिते', indicNote: 'शुद्धलेखन मदत इंग्रजी आणि हिंग्लिशसाठी आहे. इतर भाषांत तुम्ही लिहिलेले ऐकू शकता.',
    settingsTitle: 'माझ्या सेटिंग', setLang: 'अ‍ॅपची भाषा', setRead: 'मी बहुतेक वाचतो/वाचते', setSize: 'अक्षरांचा आकार', setSpacing: 'ओळींमधील जागा', setGap: 'शब्दांमधील जागा', setPaper: 'पानाचा रंग', setFont: 'अक्षरे (फक्त इंग्रजी)', setRate: 'आवाजाचा वेग', setRuler: 'वाचन पट्टी', setRulerLines: 'दिसणाऱ्या ओळी', setDim: 'पट्टीभोवती अंधार', setBig: 'मोठी बटणे आणि मेनू', setOnline: 'ऑनलाइन आवाजाला परवानगी', setOnlineHint: 'तुमचा मजकूर आवाजाच्या कंपनीकडे पाठवला जातो.', on: 'सुरू', off: 'बंद', smaller: 'कमी', bigger: 'जास्त',
    paper_cream: 'क्रीम', paper_white: 'पांढरा', paper_sky: 'निळा', paper_mint: 'हिरवा', paper_peach: 'पीच', paper_night: 'गडद', font_lexend: 'Lexend', font_system: 'फोनची अक्षरे', font_opendyslexic: 'OpenDyslexic',
    offlineTitle: 'इंटरनेटशिवाय चालते', offlineReady: '{lang} स्कॅनिंग या फोनवर जतन आहे.', offlineGet: '{lang} स्कॅनिंग जतन करा ({mb} MB)', offlineGetting: 'जतन करत आहे… {pct}%', offlineFail: 'जतन झाले नाही. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.', offlineInsecure: 'ऑफलाइन जतन करण्यासाठी सुरक्षित (https) पत्ता लागतो.',
    privacy: 'तुमचे फोटो आणि मजकूर याच फोनवर राहतात. खाते नाही. जाहिराती नाहीत.', deleteAll: 'माझी सर्व पाने काढून टाका', deleteAllSure: 'सर्व काढण्यासाठी पुन्हा स्पर्श करा', redoSetup: 'सेटअप पुन्हा करा',
    setupLang: 'तुमची भाषा निवडा', setupReadQ: 'तुम्ही बहुतेक काय वाचता?', setupLook: 'अक्षरे सोयीची करा', setupColour: 'पानाचा रंग निवडा', setupVoice: 'आवाजाचा वेग निवडा', setupHear: 'आवाज ऐका', setupStart: 'वाचायला सुरुवात करा', setupStep: 'पायरी {n} / {total}',
    preview: 'आमच्या शाळेमागे आंब्याचे झाड आहे. उन्हाळ्यात आम्ही त्याच्या सावलीत बसून वाचतो.', shared: 'पाठवलेला मजकूर', scanned: 'स्कॅन केलेले पान',
  },
  ta: {
    appName: 'Dyslexia Companion', back: 'பின்செல்', close: 'மூடு', next: 'அடுத்து', done: 'முடிந்தது', skip: 'முக்கிய பகுதிக்குச் செல்',
    navRead: 'படி', navWrite: 'எழுது', navSettings: 'அமைப்பு', navLabel: 'முதன்மை',
    homeTitle: 'இன்று என்ன படிக்கலாம்?', scanTitle: 'பக்கத்தை ஸ்கேன் செய்', scanHint: 'படம் எடு. ஒவ்வொரு சொல்லையும் கேள்.',
    gallery: 'படத்தைத் திற', paste: 'உரையை ஒட்டு', writeTile: 'கவலையின்றி எழுது', writeTileHint: 'நீ சொல்ல வருவதைப் புரிந்துகொள்ளும் எழுத்து உதவி',
    myPages: 'என் பக்கங்கள்', samples: 'மாதிரியைப் படித்துப் பார்', samplePhoto: 'மாதிரிப் படத்தை முயன்று பார்', noPages: 'நீ படித்த பக்கங்கள் இங்கே இருக்கும், இந்த போனில் மட்டும்.',
    deletePage: '{title} நீக்கு', deleted: 'நீக்கப்பட்டது.', undo: 'மீட்டெடு',
    pasteTitle: 'உரையை ஒட்டு', pasteHint: 'செய்தி, வீட்டுப்பாடம் அல்லது வேறு எதையும் ஒட்டு.', pasteButton: 'ஒட்டு', pasteFail: 'பெட்டியில் விரலை அழுத்திப் பிடித்து Paste தேர்ந்தெடு.', readThis: 'எனக்குப் படித்துக் காட்டு', pageLanguage: 'உரையின் மொழி',
    scanningTitle: 'உன் படம் படிக்கப்படுகிறது', scanLoading: 'தயாராகிறது', scanWorking: 'சொற்களைத் தேடுகிறது', scanCancel: 'நிறுத்து',
    scanEmpty: 'சொற்கள் எதுவும் கிடைக்கவில்லை. நல்ல வெளிச்சத்தில், போனைப் பக்கத்தின் மேல் நேராகப் பிடித்து மீண்டும் முயற்சி செய்.', scanWrongLang: 'பக்கம் வேறு மொழியில் உள்ளதா? மொழியைத் தேர்ந்தெடுத்து மீண்டும் முயற்சி செய்.', scanFail: 'படத்தைப் படிக்க முடியவில்லை. முதல் முறை ஸ்கேன் செய்ய ஒருமுறை இணையத்தில் இணைந்து மீண்டும் முயற்சி செய்.', tryAgain: 'மீண்டும் முயற்சி செய்',
    unsure: 'கீழே புள்ளிகள் உள்ள சொற்கள் தவறாக இருக்கலாம். சரிபார்க்கத் தொடு.',
    play: 'கேள்', pause: 'நிறுத்து', prevSentence: 'முந்தைய வாக்கியம்', nextSentence: 'அடுத்த வாக்கியம்', ruler: 'அளவுகோல்', rulerUp: 'அளவுகோலை மேலே நகர்த்து', rulerDown: 'அளவுகோலைக் கீழே நகர்த்து', look: 'தோற்றம்', readerArea: 'பக்கம். ஒவ்வொரு சொல்லாக நகர இடது, வலது அம்புகள்; கேட்க Space; சொல்லைப் பார்க்க Enter.',
    voiceNone: 'இந்த போனில் {lang} குரல் இல்லை. சொற்கள் ஒலியின்றி ஒளிரும்.', voiceHelp: 'குரலை எப்படிச் சேர்ப்பது', voiceOnline: '{lang} குரல் இணையத்தில் மட்டுமே உள்ளது. அதைப் பயன்படுத்தினால் உன் உரை ஒரு நிறுவனத்துக்கு அனுப்பப்படும்.', voiceAllow: 'இணையக் குரலைப் பயன்படுத்து', voiceFail: 'குரல் தொடங்கவில்லை. சொற்கள் ஒலியின்றி ஒளிரும்.',
    voiceHelpText: 'Android-இல்: Settings திறந்து “Text-to-speech” தேடு, Google அமைப்பைத் திறந்து “Install voice data”, பிறகு {lang} தேர்ந்தெடு. இந்த ஆப்பை மூடி மீண்டும் திற.',
    finished: 'முழுப் பக்கத்தையும் படித்துவிட்டாய்!', readAgain: 'மீண்டும் படி',
    wordParts: 'சொல்லின் பகுதிகள்', wordHear: 'கேள்', wordFrom: 'இங்கிருந்து படி', wordPhoto: 'உன் படத்திலிருந்து', wordFix: 'இந்தச் சொல்லைத் திருத்து', wordSave: 'சேமி',
    writeTitle: 'எழுது', writeLabel: 'உன் செய்தி', writePlaceholder: 'கேட்பது போலவே எழுது. சேர்ந்து திருத்துவோம்.', writeListen: 'கேள்', writeStop: 'நிறுத்து', writeCopy: 'நகலெடு', writeShare: 'அனுப்பு', copied: 'நகலெடுக்கப்பட்டது.', copyFail: 'நகலெடுக்க முடியவில்லை. உரையைத் தேர்ந்தெடுத்து நீயே நகலெடு.', writeExample: 'ஓர் எடுத்துக்காட்டைப் பார்', writeClean: 'தவறு எதுவும் இல்லை. அனுப்பும் முன் ஒருமுறை கேள்.', writeEmpty: 'எழுதும்போது எழுத்து உதவி இங்கே தோன்றும்.', writeCount: '{n} சொற்களைப் பார்', writeCountOne: '1 சொல்லைப் பார்',
    fixSpelling: 'இதைத்தான் எழுத நினைத்தாயா', fixConfusion: 'ஒரே மாதிரி ஒலிக்கும். இதுவா சரி', keepMine: 'என்னுடையதே இருக்கட்டும்', hearWord: '{word} கேள்', useWord: '{word} தேர்ந்தெடு', noIdea: 'இதை ஊகிக்க முடியவில்லை. கேட்டுவிட்டு வேறு மாதிரி எழுதிப் பார்.', hinglish: 'நான் ஆங்கில எழுத்தில் இந்தியும் எழுதுவேன்', indicNote: 'எழுத்து உதவி ஆங்கிலம், ஹிங்லிஷ் மட்டும். மற்ற மொழிகளில் எழுதியதைக் கேட்கலாம்.',
    settingsTitle: 'என் அமைப்பு', setLang: 'ஆப் மொழி', setRead: 'நான் பெரும்பாலும் படிப்பது', setSize: 'எழுத்தின் அளவு', setSpacing: 'வரிகளுக்கு இடையே இடம்', setGap: 'சொற்களுக்கு இடையே இடம்', setPaper: 'பக்கத்தின் நிறம்', setFont: 'எழுத்துரு (ஆங்கிலம் மட்டும்)', setRate: 'குரலின் வேகம்', setRuler: 'வாசிப்பு அளவுகோல்', setRulerLines: 'தெரியும் வரிகள்', setDim: 'அளவுகோலைச் சுற்றி இருள்', setBig: 'பெரிய பொத்தான்கள்', setOnline: 'இணையக் குரலை அனுமதி', setOnlineHint: 'உன் உரை குரல் நிறுவனத்துக்கு அனுப்பப்படும்.', on: 'ஆன்', off: 'ஆஃப்', smaller: 'குறை', bigger: 'கூட்டு',
    paper_cream: 'கிரீம்', paper_white: 'வெள்ளை', paper_sky: 'நீலம்', paper_mint: 'பச்சை', paper_peach: 'பீச்', paper_night: 'கருமை', font_lexend: 'Lexend', font_system: 'போன் எழுத்து', font_opendyslexic: 'OpenDyslexic',
    offlineTitle: 'இணையம் இல்லாமல் இயங்கும்', offlineReady: '{lang} ஸ்கேன் இந்த போனில் சேமிக்கப்பட்டது.', offlineGet: '{lang} ஸ்கேனைச் சேமி ({mb} MB)', offlineGetting: 'சேமிக்கிறது… {pct}%', offlineFail: 'சேமிக்க முடியவில்லை. இணையத்தைச் சரிபார்த்து மீண்டும் முயற்சி செய்.', offlineInsecure: 'ஆஃப்லைனில் சேமிக்கப் பாதுகாப்பான (https) முகவரி தேவை.',
    privacy: 'உன் படங்களும் உரையும் இந்த போனிலேயே இருக்கும். கணக்கு இல்லை. விளம்பரம் இல்லை.', deleteAll: 'என் பக்கங்கள் அனைத்தையும் நீக்கு', deleteAllSure: 'அனைத்தையும் நீக்க மீண்டும் தொடு', redoSetup: 'அமைப்பை மீண்டும் செய்',
    setupLang: 'உன் மொழியைத் தேர்ந்தெடு', setupReadQ: 'நீ பெரும்பாலும் எதைப் படிக்கிறாய்?', setupLook: 'எழுத்தை வசதியாக மாற்று', setupColour: 'பக்கத்தின் நிறத்தைத் தேர்ந்தெடு', setupVoice: 'குரலின் வேகத்தைத் தேர்ந்தெடு', setupHear: 'குரலைக் கேள்', setupStart: 'படிக்கத் தொடங்கு', setupStep: 'படி {n} / {total}',
    preview: 'எங்கள் பள்ளியின் பின்னால் ஒரு மாமரம் உள்ளது. கோடையில் அதன் நிழலில் அமர்ந்து படிப்போம்.', shared: 'பகிர்ந்த உரை', scanned: 'ஸ்கேன் செய்த பக்கம்',
  },
};

/** Short, plain meanings for words that are easy to mix up. English only for now. */
export const MEANINGS = {
  there: 'in that place', their: 'belongs to them', "they're": 'they are', your: 'belongs to you', "you're": 'you are',
  from: 'where it starts', form: 'a paper to fill in', its: 'belongs to it', "it's": 'it is', to: 'going to, to do', too: 'also, or more than enough',
  than: 'bigger than', then: 'after that', lose: 'not win, or not find', quite: 'fairly', quiet: 'not loud', where: 'which place', were: 'past of are',
  here: 'in this place', hear: 'with your ears', know: 'have in your mind', now: 'at this time', which: 'which one', whether: 'if', weather: 'sun, rain, wind',
  off: 'not on', have: 'should have', break: 'a rest, or to smash', piece: 'a part', peace: 'no fighting', buy: 'pay for it', by: 'near, or made by',
  right: 'correct, or not left', write: 'with a pen', through: 'in one side, out the other', threw: 'past of throw', "who's": 'who is', effect: 'the result', affect: 'to change something',
  accept: 'say yes to', except: 'but not', dessert: 'sweet food', was: 'past of is', saw: 'past of see', angel: 'has wings', advise: 'to give advice',
};

export function translate(lang, key, vars = {}) {
  const text = STRINGS[lang]?.[key] ?? STRINGS.en[key];
  if (text === undefined) throw new Error(`Missing string: ${key}`);
  return text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
}
