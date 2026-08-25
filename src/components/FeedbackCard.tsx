import React, { useState } from 'react';
import { Volume2, Copy, Check, Bookmark, Sparkles, AlertCircle, ArrowRight, Lightbulb } from 'lucide-react';
import { FeedbackData, SavedSentence } from '../types';
import { speakText } from '../utils/audioUtils';

interface FeedbackCardProps {
  feedback: FeedbackData;
  speechRate?: number;
  speechLang?: string;
  onAttemptChallenge?: (challengeHindi: string) => void;
  onSaveSentence?: (sentence: SavedSentence) => void;
  isSaved?: boolean;
}

export const FeedbackCard: React.FC<FeedbackCardProps> = ({
  feedback,
  speechRate = 0.9,
  speechLang = 'en-IN',
  onAttemptChallenge,
  onSaveSentence,
  isSaved = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [saved, setSaved] = useState(isSaved);

  const handleCopy = () => {
    navigator.clipboard.writeText(feedback.corrected_sentence);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePlayAudio = () => {
    setIsPlaying(true);
    speakText(feedback.corrected_sentence, {
      rate: speechRate,
      lang: speechLang,
      onEnd: () => setIsPlaying(false),
    });
  };

  const handleSave = () => {
    if (!saved && onSaveSentence) {
      onSaveSentence({
        id: 'saved-' + Date.now(),
        english: feedback.corrected_sentence,
        hindi: feedback.hindi_meaning,
        rule: feedback.grammar_rule_hinglish,
        savedAt: new Date().toISOString(),
      });
      setSaved(true);
    }
  };

  return (
    <div className="space-y-3 my-2 max-w-2xl">
      {/* Mistake Alert Box (if incorrect) formatted to Miss Nova's exact rules */}
      {!feedback.is_correct && feedback.user_sentence && (
        <div className="bg-[#FFF0F0] p-4 sm:p-5 rounded-2xl border border-[#FEE2E2] shadow-2xs space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#DC2626]">
            <span>❌</span>
            <span>Tumne bola:</span>
            <span className="font-semibold italic text-[#333]">"{feedback.user_sentence}"</span>
          </div>

          <div className="flex items-center gap-2 text-sm font-bold text-[#166534]">
            <span>✅</span>
            <span>Sahi hai:</span>
            <span className="font-bold text-[#166534]">"{feedback.corrected_sentence}"</span>
          </div>

          <div className="text-xs text-[#7C7464] font-medium flex items-start gap-1.5 pt-1 border-t border-[#FEE2E2]">
            <span className="font-bold text-[#FF9933]">💡 Trick:</span>
            <span>{feedback.grammar_rule_hinglish || feedback.mistake_breakdown}</span>
          </div>
        </div>
      )}

      {/* Main 3-Step Card with #FF9933 Left Border */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-[#EEEAE0] border-l-4 border-l-[#FF9933] space-y-4">
        {/* Card Header with Audio & Action Buttons */}
        <div className="flex items-center justify-between pb-2 border-b border-[#EEEAE0]">
          <span className="text-[11px] font-bold tracking-wide uppercase px-2.5 py-0.5 rounded-full bg-[#FAF8F2] border border-[#E8E4D8] text-[#7C7464]">
            {feedback.is_correct ? '🎉 Shabash! Perfect Sentence' : '💡 Miss Nova ka 3-Step Solution'}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePlayAudio}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-colors ${
                isPlaying
                  ? 'bg-[#FF9933] text-white'
                  : 'bg-[#F5F1E8] hover:bg-[#EEEAE0] text-[#7C7464]'
              }`}
              title="Pronunciation suno"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Suno</span>
            </button>

            <button
              onClick={handleCopy}
              className="p-1.5 rounded-full bg-[#F5F1E8] hover:bg-[#EEEAE0] text-[#7C7464] transition-colors"
              title="Copy sentence"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>

            {onSaveSentence && (
              <button
                onClick={handleSave}
                className={`p-1.5 rounded-full transition-colors ${
                  saved
                    ? 'bg-[#FF9933] text-white'
                    : 'bg-[#F5F1E8] hover:bg-[#EEEAE0] text-[#7C7464]'
                }`}
                title="Diary me save karo"
              >
                <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-white' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* 3 Step Breakdown */}
        <div className="space-y-3.5">
          {/* Step 1: ENGLISH SENTENCE */}
          <div>
            <span className="text-[10px] font-bold text-[#FF9933] uppercase tracking-widest block">
              Step 1: ENGLISH SENTENCE
            </span>
            <p className="text-lg sm:text-xl font-bold mt-1 text-[#1A1A1A] tracking-tight">
              {feedback.corrected_sentence}
            </p>
            {feedback.pronunciation_tip && (
              <p className="text-xs text-[#7C7464] mt-1 italic">
                🗣️ <span className="font-semibold">Pronunciation:</span> {feedback.pronunciation_tip}
              </p>
            )}
          </div>

          <div className="h-px bg-[#EEEAE0]" />

          {/* Step 2: HINDI ARTH */}
          <div>
            <span className="text-[10px] font-bold text-[#FF9933] uppercase tracking-widest block">
              Step 2: HINDI ARTH
            </span>
            <p className="text-base sm:text-lg font-medium mt-1 text-[#4A4A4A]">
              {feedback.hindi_meaning}
            </p>
          </div>

          <div className="h-px bg-[#EEEAE0]" />

          {/* Step 3: KYU SAHI HAI? */}
          <div>
            <span className="text-[10px] font-bold text-[#FF9933] uppercase tracking-widest block">
              Step 3: KYU SAHI HAI?
            </span>
            <p className="text-sm mt-1 text-[#666] leading-relaxed italic">
              {feedback.grammar_rule_hinglish}
            </p>
          </div>

          {/* Native Alternative Pro Tip */}
          {feedback.better_alternative && (
            <div className="p-3 bg-[#FAF8F2] rounded-xl border border-[#EEEAE0] text-xs flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-[#FF9933] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#2D2D2D]">Desi Pro Tip (Native Style):</span>{' '}
                <span className="text-[#4A4A4A] font-medium">"{feedback.better_alternative}"</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Encouragement / Next Challenge Box */}
      {feedback.next_practice_sentence_hindi && (
        <div className="bg-[#F0FDF4] p-4 rounded-2xl border border-[#DCFCE7] shadow-2xs space-y-2">
          <p className="text-sm font-medium text-[#166534]">
            ✨ <span className="font-bold">Bahut badhiya try!</span> Thoda sa aur practice karte hai. Ab iska English banao:{' '}
            <strong className="font-black">"{feedback.next_practice_sentence_hindi}"</strong>
          </p>

          {onAttemptChallenge && (
            <div className="pt-1">
              <button
                onClick={() => onAttemptChallenge(feedback.next_practice_sentence_hindi!)}
                className="px-3.5 py-1.5 bg-[#166534] hover:bg-[#14532d] text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <span>Iska English Banao</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
