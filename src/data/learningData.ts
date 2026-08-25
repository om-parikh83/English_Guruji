import { RoleplayScenario, CommonIndianMistake } from '../types';

export const INITIAL_GURU_MESSAGE = `Hi, main hu Miss Nova! 🙋‍♀️ Aap English kyu sikhna chahte ho? Job ke liye, ya daily life me confident banna hai? Batao to shuru kare!`;

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'sabzi-mandi',
    title: '1. Sabzi Mandi (Market)',
    hinglishTitle: 'Sabzi wala aur Customer',
    icon: 'ShoppingBag',
    track: 'daily',
    description: 'Miss Nova sabzi wali banengi, aap customer ho. Simple English me baat karo.',
    initialGuruPrompt: "Fresh vegetables here! What vegetables do you need today?",
    firstQuestion: "Fresh vegetables here! What vegetables do you need today?",
    suggestedStarters: [
      "Give me one kilo potatoes and two onions, please.",
      "How much for one kilo of fresh tomatoes?",
      "Are these green chilies spicy?"
    ]
  },
  {
    id: 'job-interview',
    title: '2. Job Interview (Infosys HR)',
    hinglishTitle: 'Infosys HR Interview Round',
    icon: 'Briefcase',
    track: 'job',
    description: 'Miss Nova is HR of Infosys. She asks questions, you answer with confidence.',
    initialGuruPrompt: "Hello! Welcome to Infosys. Tell me about yourself.",
    firstQuestion: "Tell me about yourself.",
    suggestedStarters: [
      "I am from Ahmedabad and I am an engineer.",
      "Hello! My name is Rahul and I have 2 years of experience.",
      "I graduated recently and I am passionate about software."
    ]
  },
  {
    id: 'tea-stall',
    title: '3. Tea Stall (Chai Tapri)',
    hinglishTitle: 'Dost ke sath Chai aur Gup-shup',
    icon: 'Coffee',
    track: 'daily',
    description: 'Miss Nova aapki dost banengi chai tapri par. Casual friendly conversation karo.',
    initialGuruPrompt: "Hey friend! Let's have tea. How was your day?",
    firstQuestion: "Hey friend! Let's have tea. How was your day?",
    suggestedStarters: [
      "My day was very busy with office work.",
      "One ginger tea with less sugar, please!",
      "It was good! What are your plans for evening?"
    ]
  },
  {
    id: 'airport-immigration',
    title: '4. Airport (Immigration Officer)',
    hinglishTitle: 'Immigration & Passport Counter',
    icon: 'Plane',
    track: 'abroad',
    description: 'Miss Nova immigration officer banengi. Purpose of visit aur passport check hoga.',
    initialGuruPrompt: "Good day. May I see your passport and ticket, please?",
    firstQuestion: "What is the purpose of your visit here?",
    suggestedStarters: [
      "I am visiting for a two-week holiday and tourism.",
      "Here is my passport and student visa document.",
      "I am here for a business conference for five days."
    ]
  }
];

export const COMMON_INDIAN_MISTAKES: CommonIndianMistake[] = [
  {
    id: 'm1',
    desiWrong: 'Myself Rahul.',
    correctEnglish: 'I am Rahul. / My name is Rahul.',
    hindiMeaning: 'Mera naam Rahul hai.',
    whyWrongHinglish: "'Myself' ek reflexive pronoun hai, isse sentence shuru nahi hota. Hamesha 'I am' ya 'My name is' bolo.",
    category: 'office',
    audioNote: 'Say: I am Rahul.'
  },
  {
    id: 'm2',
    desiWrong: 'I will revert back to you.',
    correctEnglish: 'I will get back to you. / I will reply to you.',
    hindiMeaning: 'Main aapko jawab dunga.',
    whyWrongHinglish: "'Revert' ka matlab hi wapas aana/reply karna hota hai, toh 'revert back' do baar ho jata hai. Sirf 'get back to you' bolo.",
    category: 'office'
  },
  {
    id: 'm3',
    desiWrong: 'He passed out from college in 2022.',
    correctEnglish: 'He graduated from college in 2022.',
    hindiMeaning: 'Usne 2022 me college pura kiya.',
    whyWrongHinglish: "English me 'pass out' ka matlab 'behosh hona' (faint) hota hai! Degree complete karne ko 'graduated' kehte hai.",
    category: 'office'
  },
  {
    id: 'm4',
    desiWrong: 'Do one thing...',
    correctEnglish: 'Here is what you can do... / You can try this...',
    hindiMeaning: 'Ek kaam karo...',
    whyWrongHinglish: "'Do one thing' Hindi ka direct word-to-word translation hai. Angrezi me 'You can do this' ya 'How about this' bolo.",
    category: 'daily'
  },
  {
    id: 'm5',
    desiWrong: 'Today morning I woke up late.',
    correctEnglish: 'This morning I woke up late.',
    hindiMeaning: 'Aaj subah main der se utha.',
    whyWrongHinglish: "'Today morning' nahi bolte, hamesha 'This morning' ya 'Today, in the morning' bolte hai.",
    category: 'daily'
  },
  {
    id: 'm6',
    desiWrong: 'Open the AC / Close the light.',
    correctEnglish: 'Turn on the AC / Turn off the light.',
    hindiMeaning: 'AC chalu karo / Light band karo.',
    whyWrongHinglish: "Buttons/electronics ke liye 'Open/Close' nahi, 'Turn ON' aur 'Turn OFF' ya 'Switch ON/OFF' use hota hai.",
    category: 'daily'
  },
  {
    id: 'm7',
    desiWrong: 'I am having two brothers.',
    correctEnglish: 'I have two brothers.',
    hindiMeaning: 'Mere do bhai hain.',
    whyWrongHinglish: "Possession (kisi cheez ya rishte ke hone) ke liye '-ing' nahi lagta. 'I have a car' ya 'I have two brothers' bolo.",
    category: 'grammar'
  },
  {
    id: 'm8',
    desiWrong: 'Let us discuss about the project.',
    correctEnglish: 'Let us discuss the project.',
    hindiMeaning: 'Chalo project par charcha karte hain.',
    whyWrongHinglish: "'Discuss' ke sath 'about' lagana galat hai, kyunki discuss ka matlab hi kisi cheez ke bare me baat karna hai.",
    category: 'office'
  },
  {
    id: 'm9',
    desiWrong: 'She is my cousin sister.',
    correctEnglish: 'She is my cousin.',
    hindiMeaning: 'Wo meri cousin hai.',
    whyWrongHinglish: "English me 'cousin brother' ya 'cousin sister' nahi hota, sirf 'cousin' hota hai. Gender 'He/She' se pata chal jata hai.",
    category: 'daily'
  },
  {
    id: 'm10',
    desiWrong: 'I am agree with you.',
    correctEnglish: 'I agree with you.',
    hindiMeaning: 'Main aapse sehmat hu.',
    whyWrongHinglish: "'Agree' khud ek verb hai, isliye 'am' lagane ki zarurat nahi. Direct 'I agree' bolo.",
    category: 'grammar'
  },
  {
    id: 'm11',
    desiWrong: 'I will give an exam tomorrow.',
    correctEnglish: 'I will take an exam tomorrow. / I will appear for an exam.',
    hindiMeaning: 'Main kal exam dunga.',
    whyWrongHinglish: "English me Teacher exam 'GIVES' aur Student exam 'TAKES' (exam deta hai)! Ulta hota hai Hindi se.",
    category: 'slang'
  },
  {
    id: 'm12',
    desiWrong: 'Can you prepone the meeting?',
    correctEnglish: 'Can we move up / advance the meeting?',
    hindiMeaning: 'Kya meeting pehle rakh sakte hain?',
    whyWrongHinglish: "'Prepone' Indian English word hai. Global workplace me 'move up the meeting' ya 'schedule earlier' bolna behtar hai.",
    category: 'office'
  }
];
