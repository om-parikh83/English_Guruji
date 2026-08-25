import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Volume2,
  CheckCircle2,
  XCircle,
  RotateCw,
  Trophy,
  Layers,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Star,
  Award,
  BookOpen,
  Filter,
  ArrowRight,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';
import { SavedSentence } from '../types';
import { speakText } from '../utils/audioUtils';

interface FlashcardsViewProps {
  savedSentences: SavedSentence[];
  onToggleMastered: (id: string) => void;
  onAddXP: (xp: number) => void;
  speechRate?: number;
  speechLang?: string;
  onGoToDiary: () => void;
}

type QuizMode = 'flip' | 'multiple-choice' | 'spell-check';
type FilterCategory = 'all' | 'mastered' | 'learning';

// Built-in starter sentences if diary is currently empty or user wants to practice common ones
const DEFAULT_PRACTICE_SENTENCES: SavedSentence[] = [
  {
    id: 'default-1',
    english: 'I will get back to you soon.',
    hindi: 'Main aapse jaldi hi dobara sampark karunga.',
    rule: "'Revert back' bolna galat hai. Sahi phrase 'get back to you' hota hai.",
    savedAt: new Date().toISOString(),
    isMastered: true,
  },
  {
    id: 'default-2',
    english: 'May I know your name, please?',
    hindi: 'Kya main aapka shubh naam jaan sakta hu?',
    rule: "'What is your good name?' direct Hindi translation hai. Polite tareeke se 'May I know your name?' bolte hain.",
    savedAt: new Date().toISOString(),
    isMastered: true,
  },
  {
    id: 'default-3',
    english: 'This morning I woke up early.',
    hindi: 'Aaj subah main jaldi utha.',
    rule: "'Today morning' nahi bolte, hamesha 'This morning' use hota hai.",
    savedAt: new Date().toISOString(),
    isMastered: false,
  },
  {
    id: 'default-4',
    english: 'I have two brothers and one sister.',
    hindi: 'Mere do bhai aur ek behen hain.',
    rule: "Family relations/possession ke liye 'I am having' nahi, 'I have' lagta hai.",
    savedAt: new Date().toISOString(),
    isMastered: true,
  },
  {
    id: 'default-5',
    english: 'Can I please have the bill?',
    hindi: 'Kya mujhe bill mil sakta hai?',
    rule: "Restaurant me bill maangne ke liye 'Check/Bill please' ya 'Can I have the bill?' bole.",
    savedAt: new Date().toISOString(),
    isMastered: false,
  },
];

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  savedSentences,
  onToggleMastered,
  onAddXP,
  speechRate = 0.9,
  speechLang = 'en-IN',
  onGoToDiary,
}) => {
  // Use user's saved sentences if available, otherwise include defaults so user can immediately practice
  const effectiveSentences = useMemo(() => {
    return savedSentences.length > 0 ? savedSentences : DEFAULT_PRACTICE_SENTENCES;
  }, [savedSentences]);

  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');
  const [activeMode, setActiveMode] = useState<QuizMode>('flip');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Multiple-choice state
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [mcqAnswered, setMcqAnswered] = useState(false);
  const [mcqCorrect, setMcqCorrect] = useState(false);

  // Session stats
  const [score, setScore] = useState(0);
  const [cardsReviewed, setCardsReviewed] = useState(0);
  const [streakCount, setStreakCount] = useState(0);

  // Filtered list
  const filteredList = useMemo(() => {
    if (activeFilter === 'mastered') {
      const list = effectiveSentences.filter((s) => s.isMastered);
      return list.length > 0 ? list : effectiveSentences;
    }
    if (activeFilter === 'learning') {
      const list = effectiveSentences.filter((s) => !s.isMastered);
      return list.length > 0 ? list : effectiveSentences;
    }
    return effectiveSentences;
  }, [effectiveSentences, activeFilter]);

  const currentCard = filteredList[currentIndex] || filteredList[0];

  // Generate options for Multiple Choice mode
  const currentOptions = useMemo(() => {
    if (!currentCard) return [];
    const correct = currentCard.english;
    const others = effectiveSentences
      .filter((s) => s.id !== currentCard.id)
      .map((s) => s.english);

    // Shuffle and pick 3 wrong options or fallback distractor phrases
    const shuffledOthers = [...others].sort(() => 0.5 - Math.random()).slice(0, 3);
    
    // Fill up to 3 distractors if fewer saved sentences
    const distractors = [
      'I am agree with your point.',
      'Myself Rahul from sales department.',
      'He passed out college last year.',
      'Do one thing and call him.',
      'I will revert back immediately.',
    ];
    for (const d of distractors) {
      if (shuffledOthers.length < 3 && d !== correct && !shuffledOthers.includes(d)) {
        shuffledOthers.push(d);
      }
    }

    const all = [correct, ...shuffledOthers].sort(() => 0.5 - Math.random());
    return all;
  }, [currentCard, effectiveSentences]);

  // Reset card state when moving to another card
  useEffect(() => {
    setIsFlipped(false);
    setSelectedOption(null);
    setMcqAnswered(false);
    setMcqCorrect(false);
  }, [currentIndex, activeFilter, activeMode]);

  const handleNextCard = () => {
    if (currentIndex < filteredList.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Loop back or finish
      setCurrentIndex(0);
    }
  };

  const handlePrevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      setCurrentIndex(filteredList.length - 1);
    }
  };

  const handlePlayAudio = (text: string) => {
    setIsPlayingAudio(true);
    speakText(text, {
      rate: speechRate,
      lang: speechLang,
      onEnd: () => setIsPlayingAudio(false),
    });
  };

  // Multiple Choice Selection Handler
  const handleSelectOption = (option: string) => {
    if (mcqAnswered || !currentCard) return;

    setSelectedOption(option);
    setMcqAnswered(true);

    const isRight = option.trim().toLowerCase() === currentCard.english.trim().toLowerCase();
    setMcqCorrect(isRight);
    setCardsReviewed((c) => c + 1);

    if (isRight) {
      setScore((s) => s + 1);
      setStreakCount((st) => st + 1);
      onAddXP(15);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });
    } else {
      setStreakCount(0);
    }
  };

  // Flip card "I knew it" or "Need more practice"
  const handleFlipCardMark = (knewIt: boolean) => {
    setCardsReviewed((c) => c + 1);
    if (knewIt) {
      setScore((s) => s + 1);
      setStreakCount((st) => st + 1);
      onAddXP(10);
      if (!currentCard.isMastered) {
        onToggleMastered(currentCard.id);
      }
      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.65 },
      });
    } else {
      setStreakCount(0);
    }
    handleNextCard();
  };

  const masteredCount = effectiveSentences.filter((s) => s.isMastered).length;
  const isCustomUserDiary = savedSentences.length > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-12">
      {/* Top Banner & Gamification Summary */}
      <div className="bg-[#FAF8F2] rounded-3xl p-6 sm:p-8 border border-[#EEEAE0] shadow-2xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-[#A69F90] tracking-[0.2em] mb-2 block">
              Interactive Memory Revision
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#2D2D2D] tracking-tight flex items-center gap-2">
              <span>Smart Flashcards & Quiz 🃏</span>
            </h2>
            <p className="text-sm text-[#7C7464] mt-2 leading-relaxed max-w-xl">
              Apni Diary ke sentences aur mastered terms ko fast-paced flashcard format me test karo. Daily revision se bolte waqt sochna nahi padega!
            </p>
          </div>

          {/* Gamified Live Scoreboard */}
          <div className="flex items-center gap-3 bg-white p-3.5 rounded-2xl border border-[#E8E4D8] shadow-xs">
            <div className="text-center px-2">
              <span className="text-[10px] font-bold text-[#7C7464] uppercase block">Reviewed</span>
              <span className="text-base font-black text-[#2D2D2D]">{cardsReviewed}</span>
            </div>
            <div className="h-7 w-px bg-[#EEEAE0]" />
            <div className="text-center px-2">
              <span className="text-[10px] font-bold text-[#166534] uppercase block">Score</span>
              <span className="text-base font-black text-[#166534]">{score}</span>
            </div>
            <div className="h-7 w-px bg-[#EEEAE0]" />
            <div className="text-center px-2 flex flex-col items-center">
              <span className="text-[10px] font-bold text-[#FF9933] uppercase flex items-center gap-0.5">
                <Flame className="w-3 h-3 fill-[#FF9933]" /> Streak
              </span>
              <span className="text-base font-black text-[#FF9933]">{streakCount}x</span>
            </div>
          </div>
        </div>

        {/* Source info pill */}
        {!isCustomUserDiary && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200/70 rounded-xl text-xs text-amber-900 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[#FF9933] shrink-0" />
              <span>
                Aapki diary abhi nayi hai, isliye humne top spoken English phrases load kiye hain! Chat karte waqt bookmark dabayein toh aapke sentences bhi yaha jud jayenge.
              </span>
            </div>
            <button
              onClick={onGoToDiary}
              className="text-xs font-bold text-[#FF9933] underline shrink-0 hover:text-amber-800"
            >
              Meri Diary
            </button>
          </div>
        )}
      </div>

      {/* Control Bar: Mode Toggle & Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-[#EEEAE0] shadow-2xs">
        {/* Quiz Mode Selector */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto bg-[#F5F1E8] p-1 rounded-full border border-[#E8E4D8]">
          <button
            onClick={() => setActiveMode('flip')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              activeMode === 'flip'
                ? 'bg-[#FF9933] text-white shadow-2xs'
                : 'text-[#7C7464] hover:text-[#2D2D2D]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>3D Flip Card</span>
          </button>
          <button
            onClick={() => setActiveMode('multiple-choice')}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              activeMode === 'multiple-choice'
                ? 'bg-[#FF9933] text-white shadow-2xs'
                : 'text-[#7C7464] hover:text-[#2D2D2D]'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Quiz (4 Options)</span>
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto no-scrollbar text-xs font-semibold">
          <button
            onClick={() => {
              setActiveFilter('all');
              setCurrentIndex(0);
            }}
            className={`px-3 py-1.5 rounded-full transition-all shrink-0 ${
              activeFilter === 'all'
                ? 'bg-[#2D2D2D] text-white font-bold'
                : 'bg-[#F5F1E8] text-[#7C7464] hover:bg-[#EEEAE0]'
            }`}
          >
            Sabhi ({effectiveSentences.length})
          </button>

          <button
            onClick={() => {
              setActiveFilter('mastered');
              setCurrentIndex(0);
            }}
            className={`px-3 py-1.5 rounded-full transition-all shrink-0 flex items-center gap-1 ${
              activeFilter === 'mastered'
                ? 'bg-emerald-700 text-white font-bold'
                : 'bg-[#F5F1E8] text-emerald-800 hover:bg-[#EEEAE0]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mastered ({masteredCount})</span>
          </button>

          <button
            onClick={() => {
              setActiveFilter('learning');
              setCurrentIndex(0);
            }}
            className={`px-3 py-1.5 rounded-full transition-all shrink-0 flex items-center gap-1 ${
              activeFilter === 'learning'
                ? 'bg-[#FF9933] text-white font-bold'
                : 'bg-[#F5F1E8] text-[#7C7464] hover:bg-[#EEEAE0]'
            }`}
          >
            <span>Abhi Seekh Rahe ({effectiveSentences.length - masteredCount})</span>
          </button>
        </div>
      </div>

      {/* Progress Bar & Counter */}
      <div className="space-y-1.5 px-1">
        <div className="flex items-center justify-between text-xs text-[#7C7464] font-semibold">
          <span>Card {currentIndex + 1} of {filteredList.length}</span>
          <span>{Math.round(((currentIndex + 1) / filteredList.length) * 100)}% Complete</span>
        </div>
        <div className="h-2 w-full bg-[#E8E4D8] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#FF9933] rounded-full transition-all duration-300 ease-out"
            style={{ width: `${((currentIndex + 1) / filteredList.length) * 100}%` }}
          />
        </div>
      </div>

      {/* ===================== MODE 1: FLIP CARD MODE ===================== */}
      {activeMode === 'flip' && currentCard && (
        <div className="space-y-5">
          {/* Main Flashcard with Click-to-Flip */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="relative min-h-[300px] sm:min-h-[340px] bg-white rounded-3xl p-6 sm:p-10 border border-[#EEEAE0] border-l-6 border-l-[#FF9933] shadow-md hover:shadow-lg transition-all cursor-pointer select-none flex flex-col justify-between group"
          >
            {/* Top Card Badge & Action Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FAF8F2] border border-[#E8E4D8] text-[#7C7464]">
                  {!isFlipped ? '❓ Front (Question - Hindi)' : '💡 Back (Sahi English & Rule)'}
                </span>
                {currentCard.isMastered && (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Mastered
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => handlePlayAudio(currentCard.english)}
                  className={`p-2 rounded-full text-xs font-semibold flex items-center gap-1 transition-colors ${
                    isPlayingAudio
                      ? 'bg-[#FF9933] text-white'
                      : 'bg-[#F5F1E8] hover:bg-[#EEEAE0] text-[#7C7464]'
                  }`}
                  title="Pronunciation suno"
                >
                  <Volume2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => onToggleMastered(currentCard.id)}
                  className={`p-2 rounded-full text-xs font-semibold transition-colors ${
                    currentCard.isMastered
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#F5F1E8] hover:bg-emerald-50 text-[#7C7464] hover:text-emerald-700'
                  }`}
                  title={currentCard.isMastered ? 'Marked as Mastered' : 'Mark as Mastered'}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Middle Card Content */}
            <div className="py-6 my-auto text-center space-y-4">
              {!isFlipped ? (
                /* Front Side: Hindi prompt */
                <div className="space-y-3">
                  <span className="text-xs uppercase font-bold text-[#FF9933] tracking-widest block">
                    Is sentence ko English me kya bolenge?
                  </span>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#1A1A1A] tracking-tight leading-snug">
                    "{currentCard.hindi}"
                  </p>
                  <p className="text-xs text-[#A69F90] flex items-center justify-center gap-1 mt-3">
                    <RotateCw className="w-3.5 h-3.5 group-hover:rotate-45 transition-transform" />
                    <span>Card par click karke English answer dekho</span>
                  </p>
                </div>
              ) : (
                /* Back Side: Correct English sentence + Grammar rule */
                <div className="space-y-4 animate-scaleUp">
                  <div>
                    <span className="text-xs uppercase font-bold text-[#166534] tracking-widest block">
                      ✓ Correct English Sentence:
                    </span>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#1A1A1A] mt-1.5 tracking-tight">
                      "{currentCard.english}"
                    </p>
                  </div>

                  <div className="max-w-md mx-auto p-3.5 bg-[#FAF8F2] rounded-2xl border border-[#EEEAE0] text-xs text-[#555] leading-relaxed italic text-left">
                    <span className="font-bold text-[#FF9933] not-italic block mb-1">
                      💡 Guruji's 3-Step Rule:
                    </span>
                    {currentCard.rule}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Flip Indicator */}
            <div className="pt-3 border-t border-[#EEEAE0] flex items-center justify-between text-xs text-[#A69F90]">
              <span>Saved on {new Date(currentCard.savedAt).toLocaleDateString()}</span>
              <span className="font-semibold text-[#FF9933] flex items-center gap-1">
                <span>{isFlipped ? 'Front pe jao' : 'Flip karke dekho'}</span>
                <RotateCw className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          {/* Action Decision Buttons (Self-Grading) */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handlePrevCard}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-white hover:bg-[#F5F1E8] border border-[#EEEAE0] text-[#2D2D2D] rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Pichla Card</span>
              </button>

              <button
                onClick={handleNextCard}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-white hover:bg-[#F5F1E8] border border-[#EEEAE0] text-[#2D2D2D] rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
              >
                <span>Agla Card</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Self assessment options */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                onClick={() => handleFlipCardMark(false)}
                className="flex-1 sm:flex-none px-5 py-2.5 bg-[#FFF0F0] hover:bg-[#fee2e2] text-[#DC2626] border border-[#FEE2E2] rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-2xs"
              >
                <XCircle className="w-4 h-4" />
                <span>Thoda Yaad Nahi Tha</span>
              </button>

              <button
                onClick={() => handleFlipCardMark(true)}
                className="flex-1 sm:flex-none px-6 py-2.5 bg-[#166534] hover:bg-[#14532d] text-white rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mujhe Yaad Tha! (+10 XP)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== MODE 2: MULTIPLE CHOICE QUIZ MODE ===================== */}
      {activeMode === 'multiple-choice' && currentCard && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EEEAE0] shadow-sm space-y-6">
            {/* Question Box */}
            <div className="p-5 bg-[#FAF8F2] rounded-2xl border border-[#EEEAE0] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#A69F90] bg-white px-3 py-1 rounded-full border border-[#E8E4D8]">
                  Hindi Translation Challenge
                </span>
                <span className="text-xs font-bold text-[#FF9933]">+15 XP for Correct Answer</span>
              </div>
              <p className="text-sm font-semibold text-[#7C7464] pt-1">
                Is Hindi sentence ka sahi English chuno:
              </p>
              <p className="text-xl sm:text-2xl font-black text-[#1A1A1A]">
                "{currentCard.hindi}"
              </p>
            </div>

            {/* 4 Interactive Options */}
            <div className="space-y-3">
              {currentOptions.map((opt, idx) => {
                const isSelected = selectedOption === opt;
                const isThisCorrect = opt.trim().toLowerCase() === currentCard.english.trim().toLowerCase();

                let style = 'bg-[#FAF8F2] border-[#EEEAE0] text-[#2D2D2D] hover:bg-white hover:border-[#FF9933] hover:shadow-xs';

                if (mcqAnswered) {
                  if (isThisCorrect) {
                    style = 'bg-[#F0FDF4] border-[#DCFCE7] text-[#166534] font-bold shadow-xs';
                  } else if (isSelected) {
                    style = 'bg-[#FFF0F0] border-[#FEE2E2] text-[#DC2626] line-through font-semibold';
                  } else {
                    style = 'bg-[#FAF8F2] border-[#EEEAE0] text-[#A69F90] opacity-50';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={mcqAnswered}
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full text-left p-4 rounded-2xl border text-sm transition-all flex items-center justify-between ${style}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-white border border-[#E8E4D8] flex items-center justify-center font-bold text-xs text-[#7C7464]">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>"{opt}"</span>
                    </div>

                    {mcqAnswered && isThisCorrect && (
                      <span className="text-[#166534] font-bold text-xs flex items-center gap-1 shrink-0">
                        <CheckCircle2 className="w-4 h-4" /> Sahi Jawab
                      </span>
                    )}

                    {mcqAnswered && isSelected && !isThisCorrect && (
                      <span className="text-[#DC2626] font-bold text-xs flex items-center gap-1 shrink-0">
                        <XCircle className="w-4 h-4" /> Galat
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Detailed Rule Breakdown after answering */}
            {mcqAnswered && (
              <div className="p-5 bg-[#FAF8F2] rounded-2xl border border-[#EEEAE0] border-l-4 border-l-[#FF9933] space-y-3 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#2D2D2D]">
                      {mcqCorrect ? '🎉 Bahut Badhiya!' : '💡 Guru ji ka 3-Step Solution:'}
                    </span>
                  </div>
                  <button
                    onClick={() => handlePlayAudio(currentCard.english)}
                    className="text-xs font-bold text-[#FF9933] hover:text-[#e68524] flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Suno
                  </button>
                </div>

                <div>
                  <p className="text-base font-bold text-[#1A1A1A]">
                    Sahi Sentence: "{currentCard.english}"
                  </p>
                  <p className="text-xs text-[#555] mt-1.5 italic leading-relaxed">
                    {currentCard.rule}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-[#EEEAE0]">
                  <button
                    onClick={() => onToggleMastered(currentCard.id)}
                    className={`text-xs font-bold flex items-center gap-1 ${
                      currentCard.isMastered ? 'text-emerald-700' : 'text-[#7C7464] hover:text-emerald-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{currentCard.isMastered ? 'Mastered ✓' : 'Mark as Mastered'}</span>
                  </button>

                  <button
                    onClick={handleNextCard}
                    className="px-5 py-2 bg-[#FF9933] hover:bg-[#e68524] text-white text-xs font-bold rounded-full flex items-center gap-1.5 transition-colors shadow-xs"
                  >
                    <span>Agla Sawal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Motivation Bar */}
      <div className="p-4 bg-white rounded-2xl border border-[#EEEAE0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#FF9933] text-white flex items-center justify-center font-bold">
            AG
          </div>
          <p className="text-[#555]">
            <strong className="text-[#2D2D2D]">Guru ji ka Mantra:</strong> Roz 5 minutes flashcards se revision karne se fluency natural ho jaati hai.
          </p>
        </div>
        <button
          onClick={onGoToDiary}
          className="px-4 py-1.5 bg-[#F5F1E8] hover:bg-[#EEEAE0] text-[#2D2D2D] font-bold rounded-full flex items-center gap-1.5 transition-colors shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#FF9933]" />
          <span>Meri Diary Dekho</span>
        </button>
      </div>
    </div>
  );
};
