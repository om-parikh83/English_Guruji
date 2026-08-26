import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Send,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  RotateCcw,
  BookOpen,
  Briefcase,
  Camera,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Flame,
  Star,
  ChevronRight,
  HelpCircle,
  Award,
  Headphones,
} from 'lucide-react';
import { Header } from './components/Header';
import { FeedbackCard } from './components/FeedbackCard';
import { RoleplayView } from './components/RoleplayView';
import { PhotoLearningView } from './components/PhotoLearningView';
import { DesiMistakesView } from './components/DesiMistakesView';
import { DiaryView } from './components/DiaryView';
import { FlashcardsView } from './components/FlashcardsView';
import { QuickChallengeModal } from './components/QuickChallengeModal';
import { PronunciationCheckerModal } from './components/PronunciationCheckerModal';
import { INITIAL_GURU_MESSAGE, ROLEPLAY_SCENARIOS } from './data/learningData';
import { ChatMessage, GoalTrack, RoleplayScenario, SavedSentence } from './types';
import { speakText, getSpeechRecognizer } from './utils/audioUtils';
import { analyzeSentenceWithSmartRules } from './utils/gurujiRuleEngine';
import { trigger7DayMilestoneFireworks, triggerQuickConfetti } from './utils/confettiUtils';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'chat' | 'roleplay' | 'photo' | 'mistakes' | 'diary' | 'flashcards'>('chat');

  // Gamification & Settings
  const [streak, setStreak] = useState<number>(() => {
    return parseInt(localStorage.getItem('ag_streak') || '1', 10);
  });
  const [stars, setStars] = useState<number>(() => {
    return parseInt(localStorage.getItem('ag_stars') || '50', 10);
  });
  const [speechRate, setSpeechRate] = useState<number>(0.9);
  const [speechLang, setSpeechLang] = useState<string>('en-IN');

  // Saved Sentences Diary
  const [savedSentences, setSavedSentences] = useState<SavedSentence[]>(() => {
    try {
      const saved = localStorage.getItem('ag_diary');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Conversation State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-msg-1',
      sender: 'guru',
      text: INITIAL_GURU_MESSAGE,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputVal, setInputVal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeGoal, setActiveGoal] = useState<GoalTrack | null>(null);
  const [activeScenario, setActiveScenario] = useState<RoleplayScenario | null>(null);
  const [targetChallenge, setTargetChallenge] = useState<string | null>(null);

  // Voice Recognition
  const [isRecording, setIsRecording] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  // Modals
  const [isChallengeModalOpen, setIsChallengeModalOpen] = useState(false);
  const [isPronunciationModalOpen, setIsPronunciationModalOpen] = useState(false);
  const [selectedPronunciationPhrase, setSelectedPronunciationPhrase] = useState<string>('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('ag_diary', JSON.stringify(savedSentences));
  }, [savedSentences]);

  useEffect(() => {
    localStorage.setItem('ag_stars', stars.toString());
  }, [stars]);

  useEffect(() => {
    localStorage.setItem('ag_streak', streak.toString());
  }, [streak]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSubmitting]);

  // Handle Voice Input
  const handleToggleVoice = () => {
    if (isRecording) {
      setIsRecording(false);
      return;
    }

    setSpeechError(null);
    const recognizer = getSpeechRecognizer(
      (transcript) => {
        setInputVal(transcript);
        setIsRecording(false);
      },
      (err) => {
        console.warn('Speech recognition error:', err);
        setSpeechError('Mic access nahi mila ya awaaz saaf nahi thi.');
        setIsRecording(false);
      }
    );

    if (!recognizer) {
      setSpeechError('Aapke browser me speech recognition support nahi hai.');
      return;
    }

    try {
      setIsRecording(true);
      recognizer.start();
    } catch (e) {
      console.error(e);
      setIsRecording(false);
    }
  };

  // Send Message / Process Evaluation
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputVal).trim();
    if (!text || isSubmitting) return;

    setInputVal('');
    setSpeechError(null);

    // 1. Check if user is selecting initial goal
    if (!activeGoal && messages.length <= 2) {
      const lower = text.toLowerCase();
      let chosenGoal: GoalTrack | null = null;
      let replyText = '';

      if (lower.includes('job') || lower.includes('office') || lower.includes('naukri')) {
        chosenGoal = 'job';
        const scenario = ROLEPLAY_SCENARIOS[1]; // Infosys HR
        setActiveGoal('job');
        setActiveScenario(scenario);
        replyText = `Arre perfect! Job ke liye English sikhna sabse best decision hai. 💼

Chalo direct Infosys HR Interview ka roleplay shuru karte hai! Main hu Infosys ki HR:
👉 "Tell me about yourself"

Ab aap English me 1 sentence bolo!`;
      } else if (lower.includes('interview')) {
        chosenGoal = 'interview';
        const scenario = ROLEPLAY_SCENARIOS[1]; // Infosys HR
        setActiveGoal('interview');
        setActiveScenario(scenario);
        replyText = `Superb! Interview me confidence hi key hai. 🌟

Main hu Infosys ki HR Interviewer:
👉 "Tell me about yourself"

Apne baare me 1 sentence bolo!`;
      } else if (lower.includes('daily') || lower.includes('baat') || lower.includes('life') || lower.includes('confident')) {
        chosenGoal = 'daily';
        const scenario = ROLEPLAY_SCENARIOS[0]; // Sabzi Mandi
        setActiveGoal('daily');
        setActiveScenario(scenario);
        replyText = `Badiya! Daily life me bolte hi confidence double ho jayega. 🥦

Chalo Sabzi Mandi ka roleplay karte hai! Main hu sabzi wali:
👉 "Fresh vegetables here! What vegetables do you need today?"

Ab English me 1 sentence bolo!`;
      } else if (lower.includes('uk') || lower.includes('usa') || lower.includes('abroad') || lower.includes('foreign') || lower.includes('travel')) {
        chosenGoal = 'abroad';
        const scenario = ROLEPLAY_SCENARIOS[3]; // Airport Immigration
        setActiveGoal('abroad');
        setActiveScenario(scenario);
        replyText = `Wah! UK/USA jane ke liye English solid honi chahiye. ✈️

Chalo Airport Immigration ka roleplay karte hai. Main hu Immigration Officer:
👉 "What is the purpose of your visit here?"

Ab visa ya visit ka 1 sentence English me bolo!`;
      }

      if (chosenGoal) {
        setMessages((prev) => [
          ...prev,
          {
            id: 'msg-' + Date.now(),
            sender: 'user',
            text: text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
          {
            id: 'msg-guru-' + Date.now(),
            sender: 'guru',
            text: replyText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        return;
      }
    }

    // 2. Normal practice / Sentence evaluation with Server API
    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsSubmitting(true);

    try {
      const historyContext = messages.map((m) => ({
        sender: m.sender,
        text: m.text,
      }));

      const res = await fetch('/api/guru/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userInput: text,
          goal: activeGoal || 'daily',
          roleplayScenario: activeScenario ? activeScenario.title : null,
          targetSentenceToTranslate: targetChallenge,
          history: historyContext,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to analyze');
      }

      const feedback = data.data;

      // Add points & confetti if correct
      if (feedback.is_correct) {
        setStars((s) => s + 15);
        confetti({
          particleCount: 50,
          spread: 45,
          origin: { y: 0.7 },
        });
      }

      // Update target challenge to the next practice sentence if provided
      if (feedback.next_practice_sentence_hindi) {
        setTargetChallenge(feedback.next_practice_sentence_hindi);
      }

      const guruReplyMsg: ChatMessage = {
        id: 'msg-guru-' + Date.now(),
        sender: 'guru',
        text: feedback.roleplay_reply
          ? `${feedback.roleplay_reply}\n\n👉 Ab agla sentence bolo!`
          : feedback.is_correct
          ? `Super! Ab yeh sentence English me bolo: "${feedback.next_practice_sentence_hindi}"`
          : `Ghabrao mat, seekhte hain! Ab yeh try karo: "${feedback.next_practice_sentence_hindi}"`,
        feedback: feedback,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, guruReplyMsg]);
    } catch (err: any) {
      console.warn("Client fallback triggered for input:", text, err);
      // Smart Guruji rule engine evaluates sentence instantly
      const fallbackFeedback = analyzeSentenceWithSmartRules(
        text,
        activeGoal || 'daily',
        activeScenario ? activeScenario.title : null
      );

      if (fallbackFeedback.next_practice_sentence_hindi) {
        setTargetChallenge(fallbackFeedback.next_practice_sentence_hindi);
      }

      const fallbackReplyMsg: ChatMessage = {
        id: 'msg-guru-' + Date.now(),
        sender: 'guru',
        text: fallbackFeedback.roleplay_reply
          ? `${fallbackFeedback.roleplay_reply}\n\n👉 Ab agla sentence bolo!`
          : `Shabash! Ab agla sentence English me bolo: "${fallbackFeedback.next_practice_sentence_hindi}"`,
        feedback: fallbackFeedback,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, fallbackReplyMsg]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleIncrementStreak = () => {
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    if (nextStreak % 7 === 0) {
      trigger7DayMilestoneFireworks();
    } else {
      triggerQuickConfetti();
    }
  };

  const handleTriggerMilestoneFireworks = () => {
    trigger7DayMilestoneFireworks();
  };

  const handleSelectGoalQuick = (goalKey: string) => {
    handleSendMessage(goalKey);
  };

  const handleStartRoleplay = (scenario: RoleplayScenario) => {
    setActiveScenario(scenario);
    setActiveGoal(scenario.track);
    setActiveTab('chat');

    const startMsg: ChatMessage = {
      id: 'msg-roleplay-' + Date.now(),
      sender: 'guru',
      text: `Chalo roleplay karte hain! 🎭
Role: **${scenario.title}** (${scenario.hinglishTitle})

Miss Nova: "${scenario.firstQuestion}"

👉 Ab aap simple English me 1 sentence bolo!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, startMsg]);
  };

  const handleSaveSentence = (sentence: SavedSentence) => {
    setSavedSentences((prev) => [sentence, ...prev]);
    setStars((s) => s + 5);
  };

  const handleRemoveSaved = (id: string) => {
    setSavedSentences((prev) => prev.filter((s) => s.id !== id));
  };

  const handleToggleMastered = (id: string) => {
    setSavedSentences((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isMastered: !s.isMastered } : s))
    );
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'init-msg-1',
        sender: 'guru',
        text: INITIAL_GURU_MESSAGE,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setActiveGoal(null);
    setActiveScenario(null);
    setTargetChallenge(null);
  };

  return (
    <div className="min-h-screen bg-[#FDFCF9] text-[#2D2D2D] flex flex-col font-sans selection:bg-[#FF9933]/20">
      {/* Header with Navigation & Audio Controls */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        streak={streak}
        stars={stars}
        speechRate={speechRate}
        setSpeechRate={setSpeechRate}
        speechLang={speechLang}
        setSpeechLang={setSpeechLang}
        savedCount={savedSentences.length}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto overflow-hidden">
        {/* Sleek Sidebar (Desktop only for Chat tab, provides persistent goal context) */}
        {activeTab === 'chat' && (
          <aside className="w-72 bg-[#FAF8F2] border-r border-[#EEEAE0] p-6 flex flex-col gap-6 hidden lg:flex shrink-0">
            {/* Current Learning Goal */}
            <div>
              <h3 className="text-[10px] uppercase font-bold text-[#A69F90] tracking-[0.2em] mb-3">
                Student Profile & Goal
              </h3>
              <div className="p-4 bg-white border border-[#E8E4D8] rounded-xl shadow-2xs">
                <p className="font-bold text-sm text-[#2D2D2D]">
                  {activeScenario
                    ? activeScenario.title
                    : activeGoal === 'job'
                    ? 'Job & Office English'
                    : activeGoal === 'interview'
                    ? 'Job Interview Practice'
                    : activeGoal === 'abroad'
                    ? 'UK / USA Jaanewala'
                    : activeGoal === 'daily'
                    ? 'Daily Life Confident'
                    : 'Goal Select Karo'}
                </p>
                <p className="text-xs text-[#7C7464] mt-1 italic">
                  {activeScenario
                    ? activeScenario.hinglishTitle
                    : 'Targeted Hinglish Spoken Practice'}
                </p>
                <div className="mt-3.5 h-1.5 w-full bg-[#E8E4D8] rounded-full overflow-hidden">
                  <div className="w-[60%] h-full bg-[#FF9933] rounded-full" />
                </div>
              </div>
            </div>

            {/* Miss Nova's Rules Section */}
            <div>
              <h3 className="text-[10px] uppercase font-bold text-[#A69F90] tracking-[0.2em] mb-3">
                Miss Nova's Rules 🙋‍♀️
              </h3>
              <div className="space-y-3.5">
                <div className="flex gap-2.5 items-start">
                  <div className="text-sm">🗣️</div>
                  <p className="text-xs text-[#555] leading-relaxed">
                    <strong>Har explanation ke baad</strong> ek sentence zaroor bolo!
                  </p>
                </div>
                <div className="flex gap-2.5 items-start">
                  <div className="text-sm">❌➡️✅</div>
                  <p className="text-xs text-[#555] leading-relaxed">
                    Galti par Miss Nova <strong>❌ Tumne bola, ✅ Sahi hai, 💡 Trick</strong> batayengi.
                  </p>
                </div>
                <div className="flex gap-2.5 items-start">
                  <div className="text-sm">🎭</div>
                  <p className="text-xs text-[#555] leading-relaxed">
                    Sabzi Mandi, Infosys HR, Tea Stall & Airport roleplay live karo.
                  </p>
                </div>
              </div>
            </div>

            {/* Pronunciation Tool Launch */}
            <div className="p-4 bg-white border border-[#E8E4D8] rounded-2xl shadow-2xs space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF9933] block">
                Voice Lab
              </span>
              <p className="text-xs font-bold text-[#2D2D2D]">Pronunciation Checker</p>
              <p className="text-[11px] text-[#7C7464]">Check pronunciation score (0-100) & Hinglish guide.</p>
              <button
                onClick={() => setIsPronunciationModalOpen(true)}
                className="w-full py-2 bg-[#F5F1E8] hover:bg-[#FF9933] hover:text-white text-[#FF9933] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-[#E8E4D8]"
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>Check Pronunciation</span>
              </button>
            </div>

            {/* Today's Streak & 7-Day Milestone Card at bottom of sidebar */}
            <div className="mt-auto p-4 bg-gradient-to-br from-[#FF9933] to-[#E68524] rounded-2xl text-white shadow-md space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold opacity-90 uppercase tracking-wider">Spoken Streak</p>
                  <p className="text-2xl font-black flex items-center gap-1.5 mt-0.5">
                    <span>🔥 {streak} Days</span>
                  </p>
                </div>
                <button
                  onClick={handleIncrementStreak}
                  title="Daily practice completed (+1 Day)"
                  className="px-2.5 py-1 bg-white/20 hover:bg-white/30 active:scale-95 text-white rounded-lg text-xs font-bold transition-all border border-white/30 backdrop-blur-xs"
                >
                  +1 Day
                </button>
              </div>

              {/* 7-Day Milestone Progress Dots */}
              <div className="space-y-1.5 pt-1 border-t border-white/20">
                <div className="flex items-center justify-between text-[11px] font-medium opacity-95">
                  <span>7-Day Milestone:</span>
                  <span className="font-bold">
                    {streak % 7 === 0 ? '🏆 Milestone Reached!' : `Day ${(streak % 7) || 7} of 7`}
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
                    const currentCycleDay = streak % 7 === 0 ? 7 : streak % 7;
                    const isCompleted = dayNum <= currentCycleDay;
                    const isCurrent = dayNum === currentCycleDay;

                    return (
                      <div
                        key={dayNum}
                        className={`h-2 rounded-full transition-all ${
                          isCompleted
                            ? 'bg-white shadow-xs'
                            : 'bg-white/30'
                        } ${isCurrent ? 'ring-1 ring-white' : ''}`}
                        title={`Day ${dayNum}`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Milestone Fireworks Celebration Button */}
              <button
                onClick={handleTriggerMilestoneFireworks}
                className={`w-full py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                  streak % 7 === 0
                    ? 'bg-yellow-300 hover:bg-yellow-200 text-amber-950 animate-bounce'
                    : 'bg-white/20 hover:bg-white/30 text-white'
                }`}
              >
                <span>🎆 Launch Fireworks</span>
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>
        )}

        {/* Main Content View (Chat, Roleplay, Photo, Mistakes, Diary) */}
        <main className="flex-1 flex flex-col bg-[#FDFCF9] overflow-hidden">
          {/* TAB 1: MISS NOVA CHAT */}
          {activeTab === 'chat' && (
            <div className="flex-1 flex flex-col h-[calc(100vh-70px)] sm:h-[calc(100vh-80px)] overflow-hidden">
              {/* Sub-header Bar with Quick Actions */}
              <div className="h-12 bg-white/70 backdrop-blur-xs border-b border-[#EEEAE0] px-4 sm:px-6 flex items-center justify-between text-xs shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#FF9933] animate-ping" />
                  <span className="font-bold text-[#2D2D2D]">
                    {activeScenario
                      ? `Roleplay: ${activeScenario.title}`
                      : activeGoal
                      ? `Goal: ${activeGoal.toUpperCase()}`
                      : 'Miss Nova Spoken English Classroom'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsPronunciationModalOpen(true)}
                    className="px-2.5 py-1 bg-[#F5F1E8] hover:bg-[#EEEAE0] text-[#7C7464] rounded-full font-bold text-[11px] flex items-center gap-1 border border-[#E8E4D8]"
                  >
                    <Headphones className="w-3 h-3 text-[#FF9933]" />
                    <span>Pronunciation Check</span>
                  </button>

                  <button
                    onClick={() => setIsChallengeModalOpen(true)}
                    className="lg:hidden px-2.5 py-1 bg-[#FF9933] text-white rounded-full font-bold text-[11px] flex items-center gap-1 shadow-2xs"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Quiz (+25 XP)</span>
                  </button>

                  <button
                    onClick={handleResetChat}
                    title="Nayi shuruat karo"
                    className="p-1.5 rounded-full text-[#7C7464] hover:bg-[#F5F1E8] hover:text-[#2D2D2D] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Chat Messages Scrollable Feed */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
                {messages.map((msg) => (
                  <div key={msg.id} className="w-full">
                    {msg.sender === 'user' ? (
                      /* User Message (Right Aligned with Sleek Dark Pill) */
                      <div className="flex gap-3 sm:gap-4 items-start flex-row-reverse max-w-2xl ml-auto">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#7C7464] rounded-full flex items-center justify-center text-white text-sm sm:text-base font-bold shrink-0 select-none shadow-xs">
                          U
                        </div>
                        <div className="space-y-1">
                          <div className="bg-[#7C7464] text-white p-4 sm:p-4.5 rounded-2xl rounded-tr-none shadow-xs text-sm sm:text-[15px] leading-relaxed">
                            <p>{msg.text}</p>
                          </div>
                          <span className="text-[10px] font-bold text-[#A69F90] px-1 block text-right">
                            {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    ) : (
                      /* Guru / Miss Nova Message (Left Aligned with Sleek White Card & MN Icon) */
                      <div className="flex gap-3 sm:gap-4 items-start max-w-2xl">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#FF9933] rounded-full flex items-center justify-center text-white text-sm sm:text-base font-black shrink-0 select-none shadow-xs">
                          MN
                        </div>
                        <div className="space-y-3 flex-1">
                          {/* Main Guru Text Bubble */}
                          <div className="bg-white p-4 sm:p-5 rounded-2xl rounded-tl-none shadow-sm border border-[#E8E4D8] text-sm sm:text-[15px] leading-relaxed text-[#2D2D2D]">
                            <p className="whitespace-pre-wrap">{msg.text}</p>

                            {/* Option Buttons on First Greeting - 4 Specific Goal Tracks */}
                            {msg.id === 'init-msg-1' && !activeGoal && (
                              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div
                                  onClick={() => handleSelectGoalQuick('Job ke liye')}
                                  className="p-3 border border-[#EEEAE0] rounded-xl text-xs sm:text-sm flex items-center gap-2.5 hover:border-[#FF9933] hover:bg-[#FAF8F2] cursor-pointer bg-[#FDFCF9] transition-all font-semibold"
                                >
                                  <span className="text-base">💼</span>
                                  <span>Job ke liye</span>
                                </div>

                                <div
                                  onClick={() => handleSelectGoalQuick('Interview')}
                                  className="p-3 border border-[#EEEAE0] rounded-xl text-xs sm:text-sm flex items-center gap-2.5 hover:border-[#FF9933] hover:bg-[#FAF8F2] cursor-pointer bg-[#FDFCF9] transition-all font-semibold"
                                >
                                  <span className="text-base">🎯</span>
                                  <span>Interview</span>
                                </div>

                                <div
                                  onClick={() => handleSelectGoalQuick('Daily Life')}
                                  className="p-3 border border-[#EEEAE0] rounded-xl text-xs sm:text-sm flex items-center gap-2.5 hover:border-[#FF9933] hover:bg-[#FAF8F2] cursor-pointer bg-[#FDFCF9] transition-all font-semibold"
                                >
                                  <span className="text-base">☕</span>
                                  <span>Daily Life me confident</span>
                                </div>

                                <div
                                  onClick={() => handleSelectGoalQuick('UK/USA Jaanewala')}
                                  className="p-3 border border-[#EEEAE0] rounded-xl text-xs sm:text-sm flex items-center gap-2.5 hover:border-[#FF9933] hover:bg-[#FAF8F2] cursor-pointer bg-[#FDFCF9] transition-all font-semibold"
                                >
                                  <span className="text-base">✈️</span>
                                  <span>UK / USA Jaanewala</span>
                                </div>
                              </div>
                            )}

                            {/* Roleplay Starters Suggestions */}
                            {msg.text.includes('Role:') && activeScenario && (
                              <div className="mt-3.5 pt-3.5 border-t border-[#EEEAE0] space-y-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C7464] block">
                                  Try bolo (Sample Starters):
                                </span>
                                <div className="space-y-1.5">
                                  {activeScenario.suggestedStarters.map((starter, sIdx) => (
                                    <button
                                      key={sIdx}
                                      onClick={() => handleSendMessage(starter)}
                                      className="w-full text-left p-2.5 rounded-xl bg-[#FAF8F2] hover:bg-white border border-[#EEEAE0] hover:border-[#FF9933] text-xs font-medium text-[#2D2D2D] transition-all flex items-center justify-between"
                                    >
                                      <span>"{starter}"</span>
                                      <ChevronRight className="w-3.5 h-3.5 text-[#A69F90]" />
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* 3-Step Feedback Card */}
                          {msg.feedback && (
                            <FeedbackCard
                              feedback={msg.feedback}
                              speechRate={speechRate}
                              speechLang={speechLang}
                              onAttemptChallenge={(challenge) => {
                                setInputVal('');
                                setTargetChallenge(challenge);
                                handleSendMessage(challenge);
                              }}
                              onSaveSentence={handleSaveSentence}
                            />
                          )}

                          <span className="text-[10px] font-bold text-[#A69F90] px-1 block">
                            Miss Nova • {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Submitting Loading Indicator */}
                {isSubmitting && (
                  <div className="flex items-start gap-3 pl-1">
                    <div className="w-10 h-10 rounded-full bg-[#FF9933] text-white flex items-center justify-center font-bold text-sm animate-bounce select-none">
                      MN
                    </div>
                    <div className="p-4 bg-white border border-[#E8E4D8] rounded-2xl rounded-tl-none shadow-2xs flex items-center gap-2 text-xs text-[#7C7464] font-medium">
                      <span className="w-2 h-2 rounded-full bg-[#FF9933] animate-ping" />
                      <span>Miss Nova check kar rahi hain...</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompt Suggestions Bar */}
              <div className="px-4 sm:px-6 py-2 bg-[#FAF8F2] border-t border-[#EEEAE0] flex items-center gap-2 overflow-x-auto no-scrollbar text-xs shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#A69F90] shrink-0">
                  Try bolo:
                </span>
                {[
                  'I am go',
                  'I am from Ahmedabad and I am engineer',
                  'Give me one kilo potatoes',
                  'I will revert back to you',
                  'What is your good name?',
                ].map((hint, hIdx) => (
                  <button
                    key={hIdx}
                    onClick={() => handleSendMessage(hint)}
                    className="px-3 py-1 rounded-full bg-white hover:bg-[#F5F1E8] border border-[#E8E4D8] text-[#2D2D2D] hover:text-[#FF9933] text-[11px] font-semibold shrink-0 transition-colors"
                  >
                    "{hint}"
                  </button>
                ))}
              </div>

              {/* Speech Error Warning */}
              {speechError && (
                <div className="px-4 py-1.5 bg-[#FFF0F0] text-[#DC2626] text-xs font-medium border-t border-[#FEE2E2]">
                  ⚠️ {speechError}
                </div>
              )}

              {/* Sleek Chat Input Bar */}
              <div className="h-20 sm:h-24 bg-white border-t border-[#EEEAE0] px-4 sm:px-8 flex items-center gap-3 shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex-1 flex items-center gap-3"
                >
                  {/* Microphone Action Button */}
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    className={`h-11 w-11 sm:h-12 sm:w-12 rounded-full flex items-center justify-center shrink-0 transition-all border ${
                      isRecording
                        ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
                        : 'bg-[#F5F1E8] hover:bg-[#EEEAE0] text-[#7C7464] border-[#E8E4D8]'
                    }`}
                    title={isRecording ? 'Recording stop karo' : 'Bol kar English bolo'}
                  >
                    {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-[#FF9933]" />}
                  </button>

                  {/* Input Field Pill */}
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder={
                        isRecording
                          ? 'Miss Nova sun rahi hain, bolo...'
                          : 'Type or speak in English / Hinglish...'
                      }
                      value={inputVal}
                      onChange={(e) => setInputVal(e.target.value)}
                      disabled={isSubmitting}
                      className="w-full h-11 sm:h-12 bg-[#F5F1E8] rounded-full border border-[#E8E4D8] px-5 sm:px-6 text-sm text-[#2D2D2D] placeholder:text-[#A69F90] focus:outline-none focus:ring-2 focus:ring-[#FF9933] focus:bg-white transition-all font-medium"
                    />
                  </div>

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={!inputVal.trim() || isSubmitting}
                    className="h-11 w-11 sm:h-12 sm:w-12 bg-[#FF9933] hover:bg-[#e68524] disabled:opacity-50 text-white rounded-full flex items-center justify-center shadow-md transition-transform active:scale-95 shrink-0"
                    title="Bhejo"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 2: ROLEPLAY SCENARIOS */}
          {activeTab === 'roleplay' && (
            <div className="p-4 sm:p-6 lg:p-8 overflow-y-auto max-h-[calc(100vh-80px)]">
              <RoleplayView
                onSelectScenario={handleStartRoleplay}
                activeScenarioId={activeScenario?.id}
              />
            </div>
          )}

          {/* TAB 3: PHOTO SE SIKHO */}
          {activeTab === 'photo' && (
            <div className="p-4 sm:p-6 lg:p-8 overflow-y-auto max-h-[calc(100vh-80px)]">
              <PhotoLearningView
                onPracticeChallenge={(challenge) => {
                  setActiveTab('chat');
                  handleSendMessage(challenge);
                }}
                speechRate={speechRate}
                speechLang={speechLang}
              />
            </div>
          )}

          {/* TAB 4: TOP DESI MISTAKES */}
          {activeTab === 'mistakes' && (
            <div className="p-4 sm:p-6 lg:p-8 overflow-y-auto max-h-[calc(100vh-80px)]">
              <DesiMistakesView
                onPracticeSentence={(wrong) => {
                  setActiveTab('chat');
                  handleSendMessage(wrong);
                }}
                speechRate={speechRate}
                speechLang={speechLang}
              />
            </div>
          )}

          {/* TAB 5: MERI ANGREZI DIARY */}
          {activeTab === 'diary' && (
            <div className="p-4 sm:p-6 lg:p-8 overflow-y-auto max-h-[calc(100vh-80px)]">
              <DiaryView
                savedSentences={savedSentences}
                onRemoveSentence={handleRemoveSaved}
                onToggleMastered={handleToggleMastered}
                streak={streak}
                stars={stars}
                onTriggerFireworks={handleTriggerMilestoneFireworks}
                speechRate={speechRate}
                speechLang={speechLang}
                onStartRevisionQuiz={() => setIsChallengeModalOpen(true)}
                onGoToFlashcards={() => setActiveTab('flashcards')}
              />
            </div>
          )}

          {/* TAB 6: FLASHCARDS & QUIZ PRACTICE */}
          {activeTab === 'flashcards' && (
            <div className="p-4 sm:p-6 lg:p-8 overflow-y-auto max-h-[calc(100vh-80px)]">
              <FlashcardsView
                savedSentences={savedSentences}
                onToggleMastered={handleToggleMastered}
                onAddXP={(xp) => setStars((s) => s + xp)}
                speechRate={speechRate}
                speechLang={speechLang}
                onGoToDiary={() => setActiveTab('diary')}
              />
            </div>
          )}
        </main>
      </div>

      {/* Quick Challenge / Revision Quiz Modal */}
      <QuickChallengeModal
        isOpen={isChallengeModalOpen}
        onClose={() => setIsChallengeModalOpen(false)}
        onSuccessXP={(xp) => setStars((s) => s + xp)}
        speechRate={speechRate}
        speechLang={speechLang}
      />

      {/* Pronunciation Checker Modal */}
      <PronunciationCheckerModal
        isOpen={isPronunciationModalOpen}
        initialTargetSentence={selectedPronunciationPhrase}
        onClose={() => setIsPronunciationModalOpen(false)}
        onApplyBetterSentence={(sentence) => {
          setActiveTab('chat');
          handleSendMessage(sentence);
        }}
      />
    </div>
  );
}

