import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, X, CheckCircle, AlertCircle, Volume2, ArrowRight, RefreshCw, Trophy } from 'lucide-react';
import { speakText } from '../utils/audioUtils';

interface ChallengeData {
  hindi_sentence: string;
  situation: string;
  correct_english: string;
  options: string[];
  common_desi_mistake: string;
  grammar_rule_hinglish: string;
  pronunciation_tip?: string;
}

interface QuickChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessXP: (points: number) => void;
  speechRate?: number;
  speechLang?: string;
}

export const QuickChallengeModal: React.FC<QuickChallengeModalProps> = ({
  isOpen,
  onClose,
  onSuccessXP,
  speechRate = 0.9,
  speechLang = 'en-IN',
}) => {
  const [loading, setLoading] = useState(false);
  const [challenge, setChallenge] = useState<ChallengeData | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const fetchChallenge = async () => {
    setLoading(true);
    setSelectedOption(null);
    setIsAnswered(false);
    setIsCorrect(false);

    try {
      const resp = await fetch('/api/guru/quick-challenge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: 'Daily Baat-cheet', difficulty: 'Beginner' }),
      });
      const data = await resp.json();
      if (resp.ok && data.success) {
        setChallenge(data.data);
      } else {
        // Fallback default
        setChallenge({
          hindi_sentence: 'Main bazaar ja raha hu.',
          situation: 'Jab ghar se nikalte waqt kisi ko batana ho',
          correct_english: 'I am going to the market.',
          options: [
            'I am go to market.',
            'I am going to the market.',
            'I am going in market.',
            'Myself going market.',
          ],
          common_desi_mistake: 'I am go market bolna',
          grammar_rule_hinglish: "Kaam abhi ho raha hai isliye 'going' (-ing form) aayega aur destination se pehle 'to the' lagta hai.",
        });
      }
    } catch (err) {
      console.error(err);
      // Fallback
      setChallenge({
        hindi_sentence: 'Aapka shubh naam kya hai?',
        situation: 'Meeting someone for the first time politely',
        correct_english: 'May I know your name?',
        options: [
          'What is your good name?',
          'May I know your name?',
          'Tell me yourself name.',
          'Who are your name?',
        ],
        common_desi_mistake: "'What is your good name?' bolna jo direct Hindi translation hai",
        grammar_rule_hinglish: "English me polite tarike se naam puchne ke liye 'May I know your name?' ya 'What is your name?' bolte hai.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchChallenge();
    }
  }, [isOpen]);

  const handleSelect = (option: string) => {
    if (isAnswered || !challenge) return;
    setSelectedOption(option);
    setIsAnswered(true);

    const correct = option.trim().toLowerCase() === challenge.correct_english.trim().toLowerCase();
    setIsCorrect(correct);

    if (correct) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
      onSuccessXP(25);
    }
  };

  const playAudio = (text: string) => {
    speakText(text, { rate: speechRate, lang: speechLang });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FDFCF9] rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#EEEAE0] relative animate-scaleUp text-[#2D2D2D]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-[#7C7464] hover:bg-[#F5F1E8] hover:text-[#2D2D2D] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-9 h-9 rounded-xl bg-[#FF9933] text-white flex items-center justify-center font-bold shadow-xs">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-[#2D2D2D] text-base">Rapid Fire Challenge ⚡</h3>
            <p className="text-xs text-[#7C7464]">Sahi jawab do aur +25 XP kamao!</p>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-9 h-9 border-3 border-[#FF9933] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-[#7C7464] font-medium">Guru ji agla sawal prepare kar rahe hain...</p>
          </div>
        ) : challenge ? (
          <div className="space-y-4">
            {/* Question Card */}
            <div className="p-4 bg-[#FAF8F2] rounded-2xl border border-[#EEEAE0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#A69F90] bg-white px-2.5 py-0.5 rounded-full border border-[#E8E4D8] inline-block mb-2">
                Situation: {challenge.situation}
              </span>
              <p className="text-xs font-semibold text-[#7C7464]">Iska sahi English chuno:</p>
              <p className="text-lg font-bold text-[#1A1A1A] mt-1">"{challenge.hindi_sentence}"</p>
            </div>

            {/* Options */}
            <div className="space-y-2">
              {challenge.options.map((opt, idx) => {
                const isSelected = selectedOption === opt;
                const isThisCorrect = opt.trim().toLowerCase() === challenge.correct_english.trim().toLowerCase();

                let style = 'bg-white border-[#EEEAE0] text-[#2D2D2D] hover:bg-[#FAF8F2] hover:border-[#FF9933]';

                if (isAnswered) {
                  if (isThisCorrect) {
                    style = 'bg-[#F0FDF4] border-[#DCFCE7] text-[#166534] font-bold';
                  } else if (isSelected) {
                    style = 'bg-[#FFF0F0] border-[#FEE2E2] text-[#DC2626] line-through';
                  } else {
                    style = 'bg-[#FAF8F2] border-[#EEEAE0] text-[#A69F90] opacity-60';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => handleSelect(opt)}
                    className={`w-full text-left p-3.5 rounded-xl border text-xs font-semibold transition-all flex items-center justify-between shadow-2xs ${style}`}
                  >
                    <span>{opt}</span>
                    {isAnswered && isThisCorrect && (
                      <span className="text-[#166534] font-bold flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" /> Sahi
                      </span>
                    )}
                    {isAnswered && isSelected && !isThisCorrect && (
                      <span className="text-[#DC2626] font-bold flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" /> Galat
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation card once answered */}
            {isAnswered && (
              <div className="p-4 bg-white rounded-2xl border border-[#EEEAE0] border-l-4 border-l-[#FF9933] space-y-2 text-xs shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#2D2D2D] flex items-center gap-1">
                    💡 Guru ji ka Rule:
                  </span>
                  <button
                    onClick={() => playAudio(challenge.correct_english)}
                    className="text-[#FF9933] hover:text-[#e68524] flex items-center gap-1 font-semibold"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Suno
                  </button>
                </div>
                <p className="text-[#4A4A4A] leading-relaxed italic">
                  {challenge.grammar_rule_hinglish}
                </p>
                {challenge.common_desi_mistake && (
                  <p className="text-[11px] text-[#7C7464] bg-[#FAF8F2] p-2.5 rounded-xl border border-[#EEEAE0]">
                    <span className="font-bold text-[#DC2626]">⚠️ Desi Mistake:</span> {challenge.common_desi_mistake}
                  </p>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={fetchChallenge}
                className="px-3.5 py-2 text-xs font-bold text-[#7C7464] hover:bg-[#F5F1E8] rounded-full flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Agla Sawal</span>
              </button>

              {isAnswered && (
                <button
                  onClick={onClose}
                  className="px-5 py-2 bg-[#FF9933] hover:bg-[#e68524] text-white text-xs font-bold rounded-full flex items-center gap-1 transition-colors shadow-xs"
                >
                  <span>Ho Gaya (Continue)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
