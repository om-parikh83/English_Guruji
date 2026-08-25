import React, { useState } from 'react';
import { COMMON_INDIAN_MISTAKES } from '../data/learningData';
import { CommonIndianMistake } from '../types';
import { AlertTriangle, Check, Volume2, ArrowRight, Filter, Sparkles, BookOpen } from 'lucide-react';
import { speakText } from '../utils/audioUtils';

interface DesiMistakesViewProps {
  onPracticeSentence: (sentenceToCorrect: string) => void;
  speechRate?: number;
  speechLang?: string;
}

export const DesiMistakesView: React.FC<DesiMistakesViewProps> = ({
  onPracticeSentence,
  speechRate = 0.9,
  speechLang = 'en-IN',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);

  const filteredMistakes = COMMON_INDIAN_MISTAKES.filter((item) => {
    const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchQuery =
      item.desiWrong.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.correctEnglish.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.hindiMeaning.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchQuery;
  });

  const playAudio = (text: string, id: string) => {
    setPlayingId(id);
    speakText(text, {
      rate: speechRate,
      lang: speechLang,
      onEnd: () => setPlayingId(null),
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Banner */}
      <div className="bg-[#FAF8F2] rounded-3xl p-6 sm:p-8 border border-[#EEEAE0] shadow-2xs">
        <span className="text-[10px] uppercase font-bold text-[#A69F90] tracking-[0.2em] mb-2 block">
          Desi Fixer
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-[#2D2D2D] tracking-tight">
          Top 12 Galtiyan Jo Indians English Me Karte Hain 🇮🇳
        </h2>
        <p className="text-sm text-[#7C7464] mt-2 leading-relaxed">
          "Myself Rahul", "I will revert back", "He passed out in 2022" jaise common Indian mistakes ka asan Hinglish explanation aur sahi English seekho.
        </p>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#EEEAE0] shadow-2xs">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto no-scrollbar text-xs font-semibold">
          {[
            { id: 'all', label: 'Sabhi (All)' },
            { id: 'office', label: '💼 Office & Job' },
            { id: 'daily', label: '☕ Daily Life' },
            { id: 'grammar', label: '📐 Grammar Rules' },
            { id: 'slang', label: '🗣️ Indian Slangs' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-3.5 py-1.5 rounded-full transition-all shrink-0 ${
                selectedCategory === tab.id
                  ? 'bg-[#FF9933] text-white font-bold shadow-xs'
                  : 'bg-[#F5F1E8] text-[#7C7464] hover:bg-[#EEEAE0]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Galti search karo (jaise 'revert', 'myself')..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:w-64 px-4 py-1.5 text-xs bg-[#F5F1E8] rounded-full border border-[#E8E4D8] focus:outline-none focus:ring-2 focus:ring-[#FF9933] focus:bg-white text-[#2D2D2D]"
        />
      </div>

      {/* Mistakes List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredMistakes.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl p-5 border border-[#EEEAE0] shadow-2xs hover:shadow-md transition-all space-y-3.5"
          >
            {/* Wrong vs Right Comparison */}
            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-[#FFF0F0] border border-[#FEE2E2] flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-md bg-[#DC2626] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  ✕
                </span>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#DC2626] block">
                    Galt (Indian Desi Mistake)
                  </span>
                  <span className="text-sm font-bold text-[#555] line-through">
                    "{item.desiWrong}"
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#DCFCE7] flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[#166534] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    ✓
                  </span>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#166534] block">
                      Sahi English
                    </span>
                    <span className="text-sm font-extrabold text-[#1A1A1A]">
                      "{item.correctEnglish}"
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => playAudio(item.correctEnglish, item.id)}
                  className={`p-1.5 rounded-full text-xs font-medium flex items-center gap-1 shrink-0 ${
                    playingId === item.id
                      ? 'bg-[#FF9933] text-white'
                      : 'bg-[#DCFCE7] text-[#166534] hover:bg-[#bbf7d0]'
                  }`}
                  title="Sahi pronunciation suno"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Suno</span>
                </button>
              </div>
            </div>

            {/* Hindi Meaning */}
            <div className="text-xs font-medium text-[#4A4A4A] bg-[#FAF8F2] p-2.5 rounded-xl border border-[#EEEAE0]">
              <span className="font-bold text-[#2D2D2D]">Hindi Matlab:</span> {item.hindiMeaning}
            </div>

            {/* Hinglish Explanation */}
            <div className="text-xs text-[#555] leading-relaxed bg-[#FAF8F2] p-3 rounded-xl border border-[#EEEAE0]">
              <span className="font-bold text-[#FF9933] block mb-0.5">💡 Kyu Galat Hai?</span>
              {item.whyWrongHinglish}
            </div>

            {/* Practice in Chat Button */}
            <button
              onClick={() => onPracticeSentence(item.desiWrong)}
              className="w-full py-2 px-3 bg-[#F5F1E8] hover:bg-[#FF9933] hover:text-white text-[#2D2D2D] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-[#E8E4D8] hover:border-[#FF9933]"
            >
              <span>Guru ji ke sath isko practice karo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
