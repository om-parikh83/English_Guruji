import React, { useState } from 'react';
import { SavedSentence } from '../types';
import { BookOpen, Volume2, Trash2, CheckCircle2, Sparkles, Search, Copy, Check, TrendingUp } from 'lucide-react';
import { speakText } from '../utils/audioUtils';
import { LearningProgressChart } from './LearningProgressChart';

interface DiaryViewProps {
  savedSentences: SavedSentence[];
  onRemoveSentence: (id: string) => void;
  onToggleMastered?: (id: string) => void;
  streak?: number;
  stars?: number;
  onTriggerFireworks?: () => void;
  speechRate?: number;
  speechLang?: string;
  onStartRevisionQuiz?: () => void;
  onGoToFlashcards?: () => void;
}

export const DiaryView: React.FC<DiaryViewProps> = ({
  savedSentences,
  onRemoveSentence,
  onToggleMastered,
  streak = 1,
  stars = 50,
  onTriggerFireworks,
  speechRate = 0.9,
  speechLang = 'en-IN',
  onStartRevisionQuiz,
  onGoToFlashcards,
}) => {
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [showProgressSection, setShowProgressSection] = useState(true);

  const filtered = savedSentences.filter(
    (s) =>
      s.english.toLowerCase().includes(search.toLowerCase()) ||
      s.hindi.toLowerCase().includes(search.toLowerCase()) ||
      s.rule.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handlePlay = (text: string, id: string) => {
    setPlayingId(id);
    speakText(text, {
      rate: speechRate,
      lang: speechLang,
      onEnd: () => setPlayingId(null),
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-[#FAF8F2] rounded-3xl p-6 sm:p-8 border border-[#EEEAE0] shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-[#A69F90] tracking-[0.2em] mb-2 block">
            Personal Notebook
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#2D2D2D] tracking-tight flex items-center gap-2">
            <span>Meri Angrezi Diary 📖</span>
          </h2>
          <p className="text-sm text-[#7C7464] mt-2 leading-relaxed">
            Aapne Guru ji ke sath jo bhi sentences aur rules save kiye hain, sab yaha safe hain.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowProgressSection(!showProgressSection)}
            className={`px-3.5 py-2 font-bold text-xs rounded-full flex items-center gap-1.5 shadow-2xs transition-all shrink-0 ${
              showProgressSection
                ? 'bg-[#2D2D2D] text-white'
                : 'bg-white hover:bg-[#F5F1E8] text-[#2D2D2D] border border-[#EEEAE0]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-[#FF9933]" />
            <span>{showProgressSection ? 'Hide Progress Chart' : 'Show Progress Chart'}</span>
          </button>

          {onGoToFlashcards && (
            <button
              onClick={onGoToFlashcards}
              className="px-4 py-2 bg-[#FF9933] hover:bg-[#e68524] active:scale-95 text-white font-bold text-xs rounded-full flex items-center gap-1.5 shadow-xs transition-all shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>Flashcards & Quiz</span>
            </button>
          )}

          {savedSentences.length > 0 && onStartRevisionQuiz && (
            <button
              onClick={onStartRevisionQuiz}
              className="px-4 py-2 bg-white hover:bg-[#F5F1E8] border border-[#EEEAE0] active:scale-95 text-[#2D2D2D] font-bold text-xs rounded-full flex items-center gap-1.5 shadow-2xs transition-all shrink-0"
            >
              <span>Quick Test</span>
            </button>
          )}
        </div>
      </div>

      {/* Recharts Learning Progress & Milestone Chart Section */}
      {showProgressSection && (
        <LearningProgressChart
          savedSentences={savedSentences}
          streak={streak}
          stars={stars}
          onTriggerFireworks={onTriggerFireworks}
        />
      )}

      {/* Saved Sentences Section Header & Search Bar */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#2D2D2D] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#FF9933]" />
            <span>Saved Notebook Sentences ({filtered.length})</span>
          </h3>
        </div>

        {/* Search Bar */}
        <div className="flex items-center gap-2 bg-white p-3 rounded-full border border-[#EEEAE0] shadow-2xs px-4">
          <Search className="w-4 h-4 text-[#A69F90] shrink-0" />
          <input
            type="text"
            placeholder="Saved sentences ya words search karo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs bg-transparent focus:outline-none text-[#2D2D2D] placeholder:text-[#A69F90]"
          />
        </div>
      </div>

      {/* Sentences List */}
      {savedSentences.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-[#EEEAE0] text-center space-y-3 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-[#F5F1E8] text-[#FF9933] flex items-center justify-center mx-auto border border-[#E8E4D8]">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-[#2D2D2D] text-base">Aapki diary abhi khaali hai</h3>
          <p className="text-xs text-[#7C7464] max-w-sm mx-auto">
            Chat ya practice ke dauran kisi bhi feedback card me <span className="font-semibold text-[#FF9933]">"Bookmark"</span> icon daba kar yaha save kare.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 border border-[#EEEAE0] text-center text-xs text-[#7C7464]">
          Koi sentence match nahi hua.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-5 border border-[#EEEAE0] border-l-4 border-l-[#FF9933] shadow-2xs hover:shadow-md transition-all space-y-3 relative group"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-base font-bold text-[#1A1A1A] tracking-tight">
                  "{item.english}"
                </p>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handlePlay(item.english, item.id)}
                    className={`p-1.5 rounded-full text-xs font-medium transition-colors ${
                      playingId === item.id ? 'bg-[#FF9933] text-white' : 'bg-[#F5F1E8] hover:bg-[#EEEAE0] text-[#7C7464]'
                    }`}
                    title="Audio suno"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleCopy(item.english, item.id)}
                    className="p-1.5 rounded-full bg-[#F5F1E8] hover:bg-[#EEEAE0] text-[#7C7464] transition-colors"
                    title="Copy karo"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => onRemoveSentence(item.id)}
                    className="p-1.5 rounded-full bg-[#F5F1E8] hover:bg-rose-50 text-[#7C7464] hover:text-rose-600 transition-colors"
                    title="Hatao"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Hindi Translation */}
              <div className="p-2.5 bg-[#FAF8F2] rounded-xl border border-[#EEEAE0] text-xs font-medium text-[#4A4A4A]">
                <span className="font-bold text-[#2D2D2D]">Hindi:</span> {item.hindi}
              </div>

              {/* Grammar Rule */}
              <div className="p-3 bg-[#FAF8F2] rounded-xl border border-[#EEEAE0] text-xs text-[#555]">
                <span className="font-bold text-[#FF9933] block mb-0.5">💡 Guru ka Rule:</span>
                {item.rule}
              </div>

              <div className="flex items-center justify-between text-[10px] text-[#A69F90] pt-1 border-t border-[#EEEAE0]">
                <span>Saved on {new Date(item.savedAt).toLocaleDateString()}</span>
                {onToggleMastered && (
                  <button
                    onClick={() => onToggleMastered(item.id)}
                    className={`flex items-center gap-1 font-semibold transition-colors ${
                      item.isMastered ? 'text-emerald-600' : 'text-[#7C7464] hover:text-emerald-600'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{item.isMastered ? 'Mastered ✓' : 'Mark as Mastered'}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
