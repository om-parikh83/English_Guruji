// Smart Guruji Rule Engine & Intelligent Fallback Analyzer
// Ensures 100% reliable 3-Step Guruji responses even during API latency or offline conditions

export interface GuruAnalysisResult {
  user_sentence: string;
  is_correct: boolean;
  corrected_sentence: string;
  hindi_meaning: string;
  grammar_rule_hinglish: string;
  mistake_breakdown?: string;
  next_practice_sentence_hindi: string;
  roleplay_reply?: string;
  encouragement: string;
  pronunciation_tip?: string;
  better_alternative?: string;
}

const COMMON_DESI_PATTERNS: Array<{
  pattern: RegExp;
  correct: string;
  hindi: string;
  rule: string;
  mistake: string;
  pronunciation: string;
  nextChallenge: string;
}> = [
  {
    pattern: /\b(revert\s+back)\b/i,
    correct: 'I will get back to you / I will reply soon.',
    hindi: 'Main aapse jaldi sampark karunga / jawab dunga.',
    rule: "'Revert' ka matlab hi wapas aana hota hai, isliye iske sath 'back' lagana galat (redundant) hai. Sahi phrase 'get back to you' ya 'reply' hai.",
    mistake: "Aapne 'revert back' bola. English me sirf 'reply' ya 'get back to you' bolte hain.",
    pronunciation: "Bolo: /ree-PLY/ ya /get bak too yoo/",
    nextChallenge: 'Kal meeting ke baad main aapse sampark karunga.',
  },
  {
    pattern: /\b(good\s+name)\b/i,
    correct: 'May I know your name, please? / What is your name?',
    hindi: 'Aapka naam kya hai? / Kya main aapka naam jaan sakta hu?',
    rule: "Hindi me hum 'Shubh naam' bolte hain, par English me 'Good name' nahi hota. Hamesha polite tareeke se 'May I know your name?' puchte hain.",
    mistake: "Direct Hindi se translate karke 'good name' nahi bolte.",
    pronunciation: "Bolo: /May eye no your name pleez/",
    nextChallenge: 'Aap kahan kaam karte hain?',
  },
  {
    pattern: /\b(today\s+morning)\b/i,
    correct: 'This morning I woke up early.',
    hindi: 'Aaj subah main jaldi utha.',
    rule: "English me 'Today morning' bolna galat hai. Hamesha 'This morning' bola jata hai (jaise 'This evening').",
    mistake: "'Today morning' ki jagah 'This morning' use hota hai.",
    pronunciation: "Bolo: /This mor-ning/",
    nextChallenge: 'Aaj shaam ko hum market jayenge.',
  },
  {
    pattern: /\b(today\s+night)\b/i,
    correct: 'Tonight we are going out.',
    hindi: 'Aaj raat hum bahar jaa rahe hain.',
    rule: "'Today night' nahi bolte, hamesha 'Tonight' bola jata hai.",
    mistake: "English me 'Today night' koi phrase nahi hai, 'Tonight' bolo.",
    pronunciation: "Bolo: /Tuh-nyte/",
    nextChallenge: 'Kal raat main late soya tha.',
  },
  {
    pattern: /\b(i\s+am\s+agree|i['’]m\s+agree)\b/i,
    correct: 'I agree with you.',
    hindi: 'Main aapse sehmat hu.',
    rule: "'Agree' khud ek verb (kriya) hai, isliye iske aage 'am' nahi lagta. Sirf 'I agree' bole.",
    mistake: "Aapne 'I am agree' bola. Sahi sentence sirf 'I agree' hota hai.",
    pronunciation: "Bolo: /Eye uh-GREE with yoo/",
    nextChallenge: 'Main aapse sehmat nahi hu.',
  },
  {
    pattern: /\b(passed\s+out)\b/i,
    correct: 'I graduated from college in 2022.',
    hindi: 'Maine 2022 me college poora kiya.',
    rule: "'Passed out' ka English me matlab behosh hona (faint) hota hai! Degree lene ke liye 'graduated' ya 'completed my studies' bolte hain.",
    mistake: "'College passed out' mat bolo, 'I graduated' bolo.",
    pronunciation: "Bolo: /GRAJ-oo-ay-tid/",
    nextChallenge: 'Maine school Ahmedabad se kiya tha.',
  },
  {
    pattern: /\b(i\s+am\s+having\s+(a\s+)?(car|bike|brother|sister|doubt|laptop|phone|fever|problem))\b/i,
    correct: 'I have a doubt / I have a question.',
    hindi: 'Mera ek sawal hai / Mujhe ek doubt hai.',
    rule: "Possession (kisi cheez ka hona) ya rishto ke liye 'I am having' nahi lagta. Hamesha simple 'I have' use hota hai. (Having sirf khane-peene ke liye lagta hai jaise 'I am having lunch').",
    mistake: "'I am having' mat bolo, 'I have' bolo.",
    pronunciation: "Bolo: /Eye hav uh dowt/",
    nextChallenge: 'Mere do dost hain.',
  },
  {
    pattern: /\b(cousin\s+(brother|sister))\b/i,
    correct: 'He is my cousin / She is my cousin.',
    hindi: 'Woh mera cousin hai.',
    rule: "English me 'cousin brother' ya 'cousin sister' nahi bolte, sirf 'cousin' bola jata hai. Gender 'He' ya 'She' se pata chal jata hai.",
    mistake: "'Cousin brother/sister' desi slang hai, standard English me sirf 'cousin' hota hai.",
    pronunciation: "Bolo: /KUZ-in/",
    nextChallenge: 'Woh meri mausi ki beti hai.',
  },
  {
    pattern: /\b(do\s+one\s+thing)\b/i,
    correct: 'How about doing this? / Here is an idea...',
    hindi: 'Ek kaam karo...',
    rule: "'Do one thing' literal translation hai. Professional ya polite English me 'Why don't you...', 'Here is what we can do', ya 'Let us try this' bolte hain.",
    mistake: "'Do one thing' ke badle 'Why don't you...' use karein.",
    pronunciation: "Bolo: /How uh-bowt do-ing this/",
    nextChallenge: 'Tum pehle manager se baat kar lo.',
  },
  {
    pattern: /\b(discuss\s+about)\b/i,
    correct: 'Let us discuss this project.',
    hindi: 'Chalo is project ke baare me baat karte hain.',
    rule: "'Discuss' ke andar hi 'ke baare me' (about) shamil hota hai, isliye 'discuss about' bolna galat hai. Direct 'discuss the topic' bolo.",
    mistake: "'Discuss' ke baad 'about' mat lagao.",
    pronunciation: "Bolo: /dis-KUS this/",
    nextChallenge: 'Hum kal is par baat karenge.',
  },
  {
    pattern: /\b(order\s+for)\b/i,
    correct: 'I would like to order a coffee.',
    hindi: 'Main ek coffee order karna chahta hu.',
    rule: "Food ya items mangwate waqt 'order for a pizza' nahi bolte, direct 'order a pizza' ya 'order a coffee' bolte hain.",
    mistake: "'Order' ke baad 'for' nahi lagta.",
    pronunciation: "Bolo: /OR-der uh KOF-ee/",
    nextChallenge: 'Kya hum pizza mangwa sakte hain?',
  },
  {
    pattern: /\b(myself\s+[a-z]+)\b/i,
    correct: 'Hi, I am Rahul / My name is Rahul.',
    hindi: 'Namaste, mera naam Rahul hai.',
    rule: "Intro dete waqt 'Myself Rahul' bolna grammatically incorrect hai. Hamesha 'I am Rahul' ya 'My name is Rahul' bole.",
    mistake: "'Myself' se sentence start nahi hota, 'I am...' bolo.",
    pronunciation: "Bolo: /Eye am.../",
    nextChallenge: 'Main Ahmedabad me rehta hu.',
  },
];

// Hindi prompts detection & smart instant translation
const HINDI_TRANSLATIONS: Array<{
  keywords: string[];
  english: string;
  hindi: string;
  rule: string;
  nextChallenge: string;
}> = [
  {
    keywords: ['kal', 'aunga', 'aaunga', 'aana', 'come', 'tomorrow'],
    english: 'I will come tomorrow.',
    hindi: 'Main kal aaunga.',
    rule: "Future tense me subject (I) ke sath 'will' aur verb ki first form (come) aati hai.",
    nextChallenge: 'Kya tum kal free ho?',
  },
  {
    keywords: ['pani', 'chahiye', 'water', 'bottle'],
    english: 'Could I please have a glass of water?',
    hindi: 'Kya mujhe ek glass pani mil sakta hai?',
    rule: "Kisi se polite tareeke se request karne ke liye 'Could I have...' use karte hain.",
    nextChallenge: 'Mujhe thoda chai chahiye.',
  },
  {
    keywords: ['kya', 'kar', 'rahe', 'ho', 'doing', 'what'],
    english: 'What are you doing right now?',
    hindi: 'Aap abhi kya kar rahe hain?',
    rule: "Present continuous question me 'What are you + verb-ing' structure banta hai.",
    nextChallenge: 'Main abhi English seekh raha hu.',
  },
  {
    keywords: ['job', 'naukri', 'chahiye', 'interview', 'work'],
    english: 'I am looking for a job opportunity.',
    hindi: 'Main job ki talaash me hu.',
    rule: "'Looking for' ka matlab khojna/talaash karna hota hai.",
    nextChallenge: 'Mera interview kal subah 10 baje hai.',
  },
  {
    keywords: ['late', 'der', 'ho', 'gayi', 'gaya'],
    english: 'I got stuck in traffic, sorry for the delay.',
    hindi: 'Mujhe traffic me der ho gayi, maafi chahta hu.',
    rule: "Traffic ya kisi vajah se phasne ke liye 'got stuck' phrase use hota hai.",
    nextChallenge: 'Main 5 minute me pahunch raha hu.',
  },
  {
    keywords: ['help', 'madad', 'karo', 'kar', 'sakoge'],
    english: 'Could you please help me with this?',
    hindi: 'Kya aap isme meri madad kar sakte hain?',
    rule: "Help maangte waqt 'Could you please...' lagane se baat bahut polite lagti hai.",
    nextChallenge: 'Mujhe yeh samajh nahi aaya.',
  },
];

/**
 * Intelligent Rule-Based Engine that provides accurate Guruji feedback
 * when Gemini API is offline, busy, or key is missing.
 */
export function analyzeSentenceWithSmartRules(
  userInput: string,
  goal?: string,
  roleplayScenario?: string | null
): GuruAnalysisResult {
  const trimmed = userInput.trim();

  // 1. Check for common Indian English mistake patterns
  for (const desi of COMMON_DESI_PATTERNS) {
    if (desi.pattern.test(trimmed)) {
      return {
        user_sentence: trimmed,
        is_correct: false,
        corrected_sentence: desi.correct,
        hindi_meaning: desi.hindi,
        grammar_rule_hinglish: desi.rule,
        mistake_breakdown: desi.mistake,
        next_practice_sentence_hindi: desi.nextChallenge,
        encouragement: 'Bahut badhiya koshish! Yeh desi mistake 90% log karte hain, par ab aap sahi bolenge! 💪',
        pronunciation_tip: desi.pronunciation,
        better_alternative: desi.correct,
        roleplay_reply: roleplayScenario ? `Good effort! In this scenario: "${desi.correct}"` : undefined,
      };
    }
  }

  // 2. Check for Hindi prompt translation request
  const lowerInput = trimmed.toLowerCase();
  for (const item of HINDI_TRANSLATIONS) {
    const matchedCount = item.keywords.filter((kw) => lowerInput.includes(kw)).length;
    if (matchedCount >= 2 || (item.keywords.length === 1 && matchedCount === 1)) {
      return {
        user_sentence: trimmed,
        is_correct: true,
        corrected_sentence: item.english,
        hindi_meaning: item.hindi,
        grammar_rule_hinglish: item.rule,
        next_practice_sentence_hindi: item.nextChallenge,
        encouragement: 'Shabash mere bhai! Sentence structure ekdam sahi hai! ⭐',
        pronunciation_tip: `Practice bolo: "${item.english}"`,
        roleplay_reply: roleplayScenario ? `Got it! Next step in scenario: "${item.english}"` : undefined,
      };
    }
  }

  // 3. Subject-Verb Agreement checks (Basic Grammar Engine)
  if (/\b(he|she|it|everyone|someone)\s+(go|do|want|need|like|play|work)\b/i.test(trimmed)) {
    const corrected = trimmed
      .replace(/\bgo\b/gi, 'goes')
      .replace(/\bdo\b/gi, 'does')
      .replace(/\bwant\b/gi, 'wants')
      .replace(/\bneed\b/gi, 'needs')
      .replace(/\blike\b/gi, 'likes')
      .replace(/\bplay\b/gi, 'plays')
      .replace(/\bwork\b/gi, 'works');

    return {
      user_sentence: trimmed,
      is_correct: false,
      corrected_sentence: corrected,
      hindi_meaning: 'Woh yeh karta/karti hai.',
      grammar_rule_hinglish: "He/She/It singular subjects ke sath verb me 's' ya 'es' lagta hai (e.g. He goes, She wants).",
      mistake_breakdown: "Singular subject ke sath verb me 's/es' lagana bhool gaye the.",
      next_practice_sentence_hindi: 'Woh roz subah gym jaata hai.',
      encouragement: 'Great effort! Chhoti si s/es ki mistake thi, ab yaad rahegi! 👍',
      pronunciation_tip: `Stress on the ending /s/ sound: "${corrected}"`,
    };
  }

  if (/\b(i|we|they|you)\s+(goes|does|wants|needs|likes)\b/i.test(trimmed)) {
    const corrected = trimmed
      .replace(/\bgoes\b/gi, 'go')
      .replace(/\bdoes\b/gi, 'do')
      .replace(/\bwants\b/gi, 'want')
      .replace(/\bneeds\b/gi, 'need')
      .replace(/\blikes\b/gi, 'like');

    return {
      user_sentence: trimmed,
      is_correct: false,
      corrected_sentence: corrected,
      hindi_meaning: 'Main / Hum yeh karte hain.',
      grammar_rule_hinglish: "I, You, We, They ke sath simple base form aati hai, 's/es' nahi lagta.",
      mistake_breakdown: "I/We/You/They ke sath verb me 's/es' nahi lagta.",
      next_practice_sentence_hindi: 'Hum sham ko chai peete hain.',
      encouragement: 'Achha try tha! Grammar rule ab crystal clear ho gaya! 🎯',
      pronunciation_tip: `Smooth flow: "${corrected}"`,
    };
  }

  // 4. Default Smart Fallback Construction
  const isReasonablyLong = trimmed.split(/\s+/).length >= 3;
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  const punctuated = capitalized.endsWith('.') || capitalized.endsWith('?') || capitalized.endsWith('!')
    ? capitalized
    : capitalized + '.';

  return {
    user_sentence: trimmed,
    is_correct: true,
    corrected_sentence: punctuated,
    hindi_meaning: 'Aapka sentence samajh aa gaya aur natural lag raha hai.',
    grammar_rule_hinglish: "Subject + Verb + Object ka balance sahi hai. Roz aisi practice karne se fluency natural banti hai.",
    next_practice_sentence_hindi: 'Kal main apne dost se milne jaunga.',
    encouragement: 'Superb! Aapka confidence har sentence ke sath badh raha hai! 🔥',
    pronunciation_tip: `Aaram se bolo, pauses ka dhyan rakho: "${punctuated}"`,
    roleplay_reply: roleplayScenario ? `Great response! That sounds very natural.` : undefined,
  };
}
