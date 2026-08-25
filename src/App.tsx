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
} from 'lucide-react';
import { Header } from './components/Header';
import { FeedbackCard } from './components/FeedbackCard';
import { RoleplayView } from './components/RoleplayView';
import { PhotoLearningView } from './components/PhotoLearningView';
import { DesiMistakesView } from './components/DesiMistakesView';
import { DiaryView } from './components/DiaryView';
import { QuickChallengeModal } from './components/QuickChallengeModal';
import { INITIAL_GURU_MESSAGE, ROLEPLAY_SCENARIOS } from './data/learningData';
import { ChatMessage, GoalTrack, RoleplayScenario, SavedSentence } from './types';
import { speakText, getSpeechRecognizer } from './utils/audioUtils';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'chat' | 'roleplay' | 'photo' | 'mistakes' | 'diary'>('chat');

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

  // Quick Challenge Modal
  const [isChallengeModalOpen, setIsChallengeModalOpen] = useState(false);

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

    // 1. Check if user is selecting initial goal (1, 2, 3 or keywords)
    if (!activeGoal && messages.length <= 2) {
      const lower = text.toLowerCase();
      let chosenGoal: GoalTrack | null = null;
      let replyText = '';

      if (lower.includes('1') || lower.includes('job') || lower.includes('office') || lower.includes('interview')) {
        chosenGoal = 'job';
        const scenario = ROLEPLAY_SCENARIOS[0]; // Job interview
        setActiveGoal('job');
        setActiveScenario(scenario);
        replyText = `Arre shabash! Job ke liye English sikhna sabse best decision hai. 💼

Chalo abhi se Interviewer aur Candidate ka Roleplay shuru karte hai.
Main hu aapka HR Interviewer. 

Mera pehla sawal:
👉 "Tell me something about yourself and your background."

(Niche button se ya bol kar answer do, Guru ji check karenge!)`;
      } else if (lower.includes('2') || lower.includes('daily') || lower.includes('baat') || lower.includes('life')) {
        chosenGoal = 'daily';
        const scenario = ROLEPLAY_SCENARIOS[2]; // Cafe order
        setActiveGoal('daily');
        setActiveScenario(scenario);
        replyText = `Badiya! Daily life me English bolne se confidence 10x badhta hai. ☕

Chalo ek Café me coffee order karne ka Roleplay karte hai.
Main hu Café ka Cashier:

👉 "Hello! Welcome to our Café. What can I get for you today?"

(Batao aapko kya peena/khana hai!)`;
      } else if (lower.includes('3') || lower.includes('fluency') || lower.includes('confidence')) {
        chosenGoal = 'fluency';
        const scenario = ROLEPLAY_SCENARIOS[4]; // Making friends
        setActiveGoal('fluency');
        setActiveScenario(scenario);
        replyText = `Superb! Fluency aur confidence aayega roz bina dare bolne se. 🚀

Chalo ek naye dost se milne ka roleplay karte hai:

👉 "Hey! Nice to meet you. What do you like to do on weekends?"

(Apne hobbies ke baare me 1-2 line bolo!)`;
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
          ? `${feedback.roleplay_reply}\n\n(Niche feedback dekho)`
          : `Shabash! Niche aapke sentence ka 3-Step analysis dekho:`,
        feedback: feedback,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, guruReplyMsg]);
    } catch (err: any) {
      console.error(err);
      // Friendly fallback if API call fails
      setMessages((prev) => [
        ...prev,
        {
          id: 'msg-err-' + Date.now(),
          sender: 'guru',
          text: `Arey tension mat lo, connection me thoda issue aaya. Par aapka sentence practice jari rakho! Dobara bhejo ya dusra try karo.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectGoalQuick = (goalNum: string) => {
    handleSendMessage(goalNum);
  };

  const handleStartRoleplay = (scenario: RoleplayScenario) => {
    setActiveScenario(scenario);
    setActiveGoal(scenario.track);
    setActiveTab('chat');

    const startMsg: ChatMessage = {
      id: 'msg-roleplay-' + Date.now(),
      sender: 'guru',
      text: `${scenario.initialGuruPrompt} 🎭

Roleplay Scenario: **${scenario.title}** (${scenario.hinglishTitle})

👉 Sawal: "${scenario.firstQuestion}"

(Niche diye options me se chuno ya bol kar reply do!)`,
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
                Current Learning Goal
              </h3>
              <div className="p-4 bg-white border border-[#E8E4D8] rounded-xl shadow-2xs">
                <p className="font-bold text-sm text-[#2D2D2D]">
                  {activeScenario
                    ? activeScenario.title
                    : activeGoal === 'job'
                    ? 'Job & Office English'
                    : activeGoal === 'daily'
                    ? 'Daily Baat-cheet'
                    : activeGoal === 'fluency'
                    ? 'Fluency & Confidence'
                    : 'Spoken English Basics'}
                </p>
                <p className="text-xs text-[#7C7464] mt-1 italic">
                  {activeScenario
                    ? activeScenario.hinglishTitle
                    : 'Learning common phrases for everyday life'}
                </p>
                <div className="mt-3.5 h-1.5 w-full bg-[#E8E4D8] rounded-full overflow-hidden">
                  <div className="w-[45%] h-full bg-[#FF9933] rounded-full" />
                </div>
              </div>
            </div>

            {/* Guru's Tips Section */}
            <div>
              <h3 className="text-[10px] uppercase font-bold text-[#A69F90] tracking-[0.2em] mb-3">
                Guru's Tips
              </h3>
              <div className="space-y-3.5">
                <div className="flex gap-3">
                  <div className="text-base">💡</div>
                  <p className="text-xs text-[#555] leading-relaxed">
                    Confidence hi sabse badi key hai! Galti karo, tension mat lo.
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="text-base">🗣️</div>
                  <p className="text-xs text-[#555] leading-relaxed">
                    Chhote sentences se shuruwat karo, automatic English aayegi.
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="text-base">🎯</div>
                  <p className="text-xs text-[#555] leading-relaxed">
                    Har sentence ke baad 3-Step rule ko dhyan se padho.
                  </p>
                </div>
              </div>
            </div>

            {/* Rapid Quiz Launch in Sidebar */}
            <div className="p-4 bg-white border border-[#E8E4D8] rounded-2xl shadow-2xs space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF9933] block">
                Quick Test
              </span>
              <p className="text-xs font-bold text-[#2D2D2D]">Rapid Fire Quiz</p>
              <p className="text-[11px] text-[#7C7464]">Desi mistakes pehchano aur XP kamao!</p>
              <button
                onClick={() => setIsChallengeModalOpen(true)}
                className="w-full py-2 bg-[#F5F1E8] hover:bg-[#FF9933] hover:text-white text-[#FF9933] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-[#E8E4D8]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Start Quiz (+25 XP)</span>
              </button>
            </div>

            {/* Today's Streak Card at bottom of sidebar */}
            <div className="mt-auto p-4 bg-[#FF9933] rounded-2xl text-white shadow-xs">
              <p className="text-xs font-semibold opacity-90">Today's Streak</p>
              <p className="text-2xl font-black mt-1 flex items-center gap-1.5">
                <span>🔥 {streak} Days</span>
              </p>
            </div>
          </aside>
        )}

        {/* Main Content View (Chat, Roleplay, Photo, Mistakes, Diary) */}
        <main className="flex-1 flex flex-col bg-[#FDFCF9] overflow-hidden">
          {/* TAB 1: GURU CHAT */}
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
                      ? `Track: ${activeGoal === 'job' ? 'Job & Office' : activeGoal === 'daily' ? 'Daily Life' : 'Fluency'}`
                      : 'Angrezi Guru Live Coaching'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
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
                      /* Guru Message (Left Aligned with Sleek White Card & AG Icon) */
                      <div className="flex gap-3 sm:gap-4 items-start max-w-2xl">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#FF9933] rounded-full flex items-center justify-center text-white text-base sm:text-lg shrink-0 select-none shadow-xs">
                          🙏
                        </div>
                        <div className="space-y-3 flex-1">
                          {/* Main Guru Text Bubble */}
                          <div className="bg-white p-4 sm:p-5 rounded-2xl rounded-tl-none shadow-sm border border-[#E8E4D8] text-sm sm:text-[15px] leading-relaxed text-[#2D2D2D]">
                            <p className="whitespace-pre-wrap">{msg.text}</p>

                            {/* Option Buttons on First Greeting */}
                            {msg.id === 'init-msg-1' && !activeGoal && (
                              <div className="mt-4 space-y-2">
                                <div
                                  onClick={() => handleSelectGoalQuick('1')}
                                  className="p-3 border border-[#EEEAE0] rounded-xl text-sm flex items-center gap-3 hover:border-[#FF9933] hover:bg-[#FAF8F2] cursor-pointer bg-[#FDFCF9] transition-all font-medium"
                                >
                                  <span className="bg-white w-6 h-6 rounded flex items-center justify-center border border-[#E8E4D8] shadow-2xs font-bold text-[#FF9933] text-xs">
                                    1
                                  </span>
                                  <span>Office / Job ke liye</span>
                                </div>

                                <div
                                  onClick={() => handleSelectGoalQuick('2')}
                                  className="p-3 border border-[#EEEAE0] rounded-xl text-sm flex items-center gap-3 hover:border-[#FF9933] hover:bg-[#FAF8F2] cursor-pointer bg-[#FDFCF9] transition-all font-medium"
                                >
                                  <span className="bg-white w-6 h-6 rounded flex items-center justify-center border border-[#E8E4D8] shadow-2xs font-bold text-[#FF9933] text-xs">
                                    2
                                  </span>
                                  <span>Daily life me bolne ke liye</span>
                                </div>

                                <div
                                  onClick={() => handleSelectGoalQuick('3')}
                                  className="p-3 border border-[#EEEAE0] rounded-xl text-sm flex items-center gap-3 hover:border-[#FF9933] hover:bg-[#FAF8F2] cursor-pointer bg-[#FDFCF9] transition-all font-medium"
                                >
                                  <span className="bg-white w-6 h-6 rounded flex items-center justify-center border border-[#E8E4D8] shadow-2xs font-bold text-[#FF9933] text-xs">
                                    3
                                  </span>
                                  <span>Fluency aur Confidence ke liye</span>
                                </div>
                              </div>
                            )}

                            {/* Roleplay Starters Suggestions */}
                            {msg.text.includes('Roleplay Scenario') && activeScenario && (
                              <div className="mt-3.5 pt-3.5 border-t border-[#EEEAE0] space-y-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C7464] block">
                                  Sample Starters (Try karo):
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
                                handleSendMessage(`I will translate: "${challenge}"`);
                              }}
                              onSaveSentence={handleSaveSentence}
                            />
                          )}

                          <span className="text-[10px] font-bold text-[#A69F90] px-1 block">
                            Angrezi Guru • {msg.timestamp}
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
                      AG
                    </div>
                    <div className="p-4 bg-white border border-[#E8E4D8] rounded-2xl rounded-tl-none shadow-2xs flex items-center gap-2 text-xs text-[#7C7464] font-medium">
                      <span className="w-2 h-2 rounded-full bg-[#FF9933] animate-ping" />
                      <span>Guru ji aapka sentence analyze kar rahe hain...</span>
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
                  'I am go to market',
                  'Myself Rahul from sales',
                  'I need leave tomorrow',
                  'What is your good name?',
                  'I agree with you',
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
                          ? 'Guru ji sun rahe hain, bolo...'
                          : 'Type your English or Hinglish sentence here...'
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
                  handleSendMessage(`I will translate: "${challenge}"`);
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
                speechRate={speechRate}
                speechLang={speechLang}
                onStartRevisionQuiz={() => setIsChallengeModalOpen(true)}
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
    </div>
  );
}
