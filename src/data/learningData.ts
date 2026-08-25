import { RoleplayScenario, CommonIndianMistake } from '../types';

export const INITIAL_GURU_MESSAGE = `Namaste! 🙏 Main hu aapka Angrezi Guru. Chalo aaj se dar ke nahi, masti me English sikhte hai.

Aapko English kis liye sikhni hai? Batao:
1. Office / Job ke liye
2. Daily life me bolne ke liye
3. Fluency aur Confidence ke liye

Number bhejo!`;

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'job-interview',
    title: 'Job Interview (HR Round)',
    hinglishTitle: 'Naukri ke liye Interview',
    icon: 'Briefcase',
    track: 'job',
    description: 'HR manager ke common sawalon ke answers befikar English me do.',
    initialGuruPrompt: "Namaste! Main hu aapka Interviewer. Welcome to our company. Let's start!",
    firstQuestion: "Tell me something about yourself and your background.",
    suggestedStarters: [
      "Hi, I am Rahul. I have 2 years of experience in sales.",
      "Hello Sir, I graduated last year and I am looking for a developer job.",
      "My name is Priya. I am very passionate about digital marketing."
    ]
  },
  {
    id: 'office-leave',
    title: 'Asking Boss for Leave',
    hinglishTitle: 'Boss se Chutti Maangna',
    icon: 'Calendar',
    track: 'job',
    description: 'Polite tarike se emergency ya plan ki chutti maangne ka tarika sikho.',
    initialGuruPrompt: "Hey! I am your Manager. You wanted to discuss something?",
    firstQuestion: "Hey, do you need time off? What's the reason?",
    suggestedStarters: [
      "Sir, I need leave tomorrow because my mother is not well.",
      "Can I please take leave on Friday for a family function?",
      "I would like to request leave for two days next week."
    ]
  },
  {
    id: 'cafe-order',
    title: 'Ordering at a Café / Starbucks',
    hinglishTitle: 'Coffee & Food Order Karna',
    icon: 'Coffee',
    track: 'daily',
    description: 'Bina jhijhak ke coffee, snacks aur customization order karo.',
    initialGuruPrompt: "Welcome to Café Central! What can I get for you today?",
    firstQuestion: "Hi there! What kind of coffee or beverage would you like to have?",
    suggestedStarters: [
      "I want one hot cappuccino with less sugar, please.",
      "Can I get a cold coffee with almond milk?",
      "What snacks do you recommend for breakfast?"
    ]
  },
  {
    id: 'shopping-bargain',
    title: 'Shopping & Asking for Discounts',
    hinglishTitle: 'Dukaan me Shopping aur Discount',
    icon: 'ShoppingBag',
    track: 'daily',
    description: 'Price puchna, size maangna aur thoda discount maangne ke smart sentences.',
    initialGuruPrompt: "Hello! Welcome to our store. How can I help you today?",
    firstQuestion: "Are you looking for shirts, jeans or any special occasion outfit?",
    suggestedStarters: [
      "How much does this jacket cost?",
      "Do you have this blue shirt in Medium size?",
      "Is there any discount or ongoing offer on this item?"
    ]
  },
  {
    id: 'making-friends',
    title: 'Small Talk & Making Friends',
    hinglishTitle: 'Naye Logon se Dosti aur Baat-cheet',
    icon: 'Users',
    track: 'fluency',
    description: 'Kisi naye person se conversation shuru karna bina awkward feel hue.',
    initialGuruPrompt: "Hey! Nice weather today, right? Have we met before?",
    firstQuestion: "Hey! What do you like to do on weekends?",
    suggestedStarters: [
      "Hi! I usually love watching cricket and hanging out with friends.",
      "Hey! I like listening to music and exploring new food places.",
      "I spend my free time reading and traveling."
    ]
  },
  {
    id: 'airport-travel',
    title: 'Airport Check-in & Flights',
    hinglishTitle: 'Airport aur Travel me English',
    icon: 'Plane',
    track: 'fluency',
    description: 'Boarding pass, window seat aur security check me confidence ke sath bolo.',
    initialGuruPrompt: "Good morning! Welcome to Indigo Airlines check-in desk.",
    firstQuestion: "May I see your ticket and ID, please? Which seat do you prefer?",
    suggestedStarters: [
      "Here is my ticket. Can I please get a window seat?",
      "Good morning, I want to check in two bags.",
      "Which gate is my flight boarding from?"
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
