import React from 'react';
import { Flame, Star, Volume2, Globe, Sparkles, BookOpen, MessageSquare, Briefcase, Camera, AlertTriangle, Layers } from 'lucide-react';

interface HeaderProps {
  activeTab: 'chat' | 'roleplay' | 'photo' | 'mistakes' | 'diary' | 'flashcards';
  setActiveTab: (tab: 'chat' | 'roleplay' | 'photo' | 'mistakes' | 'diary' | 'flashcards') => void;
  streak: number;
  stars: number;
  speechRate: number;
  setSpeechRate: (rate: number) => void;
  speechLang: string;
  setSpeechLang: (lang: string) => void;
  savedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  streak,
  stars,
  speechRate,
  setSpeechRate,
  speechLang,
  setSpeechLang,
  savedCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EEEAE0] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Branding & Status Row */}
        <div className="h-16 flex items-center justify-between gap-4">
          {/* Logo & Identity */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FF9933] rounded-xl flex items-center justify-center text-white text-lg font-black shadow-xs tracking-tight select-none">
              MN
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg sm:text-xl font-bold tracking-tight text-[#2D2D2D]">
                  Miss <span className="text-[#FF9933]">Nova</span>
                </span>
                <span className="hidden sm:inline-flex text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FAF8F2] border border-[#E8E4D8] text-[#7C7464]">
                  Spoken English Didi 🙋‍♀️
                </span>
              </div>
              <p className="text-[11px] text-[#7C7464] font-medium hidden md:block">
                70% Hindi + 30% English • Friendly Spoken Practice
              </p>
            </div>
          </div>

          {/* Controls & Gamification Pills */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Level Indicator */}
            <div className="hidden sm:flex items-center gap-1.5 bg-[#F5F1E8] px-3 py-1.5 rounded-full border border-[#E8E4D8]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7C7464]">Level:</span>
              <span className="text-xs font-bold text-[#FF9933]">Daily Spoken</span>
            </div>

            {/* Streak Pill */}
            <div className="flex items-center gap-1.5 bg-[#F5F1E8] px-3 py-1.5 rounded-full border border-[#E8E4D8] text-xs font-bold text-[#2D2D2D]">
              <Flame className="w-3.5 h-3.5 text-[#FF9933] fill-[#FF9933]" />
              <span>{streak}d</span>
            </div>

            {/* XP Pill */}
            <div className="flex items-center gap-1 bg-[#FAF8F2] px-3 py-1.5 rounded-full border border-[#EEEAE0] text-xs font-bold text-[#7C7464]">
              <Star className="w-3.5 h-3.5 text-[#FF9933] fill-[#FF9933]" />
              <span>{stars} XP</span>
            </div>

            {/* Speech Rate Switcher */}
            <button
              onClick={() => setSpeechRate(speechRate === 0.9 ? 0.75 : speechRate === 0.75 ? 1.1 : 0.9)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#F5F1E8] hover:bg-[#EEEAE0] border border-[#E8E4D8] text-xs font-semibold text-[#7C7464] transition-colors"
              title="Voice Speed Badlo"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#FF9933]" />
              <span className="hidden sm:inline">{speechRate === 0.75 ? '0.75x' : speechRate === 0.9 ? '0.9x' : '1.1x'}</span>
            </button>

            {/* Voice Accent */}
            <button
              onClick={() => setSpeechLang(speechLang === 'en-IN' ? 'en-US' : 'en-IN')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#F5F1E8] hover:bg-[#EEEAE0] border border-[#E8E4D8] text-xs font-semibold text-[#7C7464] transition-colors"
              title="Voice Accent Switch"
            >
              <Globe className="w-3.5 h-3.5 text-[#7C7464]" />
              <span className="hidden sm:inline">{speechLang === 'en-IN' ? 'IN' : 'US'}</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex items-center gap-1 sm:gap-2 pb-2.5 overflow-x-auto no-scrollbar text-xs font-semibold">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all shrink-0 ${
              activeTab === 'chat'
                ? 'bg-[#FF9933] text-white shadow-xs font-bold'
                : 'text-[#7C7464] hover:text-[#2D2D2D] hover:bg-[#F5F1E8]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Guru Chat</span>
          </button>

          <button
            onClick={() => setActiveTab('roleplay')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all shrink-0 ${
              activeTab === 'roleplay'
                ? 'bg-[#FF9933] text-white shadow-xs font-bold'
                : 'text-[#7C7464] hover:text-[#2D2D2D] hover:bg-[#F5F1E8]'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Roleplay Scenarios</span>
          </button>

          <button
            onClick={() => setActiveTab('photo')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all shrink-0 ${
              activeTab === 'photo'
                ? 'bg-[#FF9933] text-white shadow-xs font-bold'
                : 'text-[#7C7464] hover:text-[#2D2D2D] hover:bg-[#F5F1E8]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Photo Se Sikho</span>
          </button>

          <button
            onClick={() => setActiveTab('mistakes')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all shrink-0 ${
              activeTab === 'mistakes'
                ? 'bg-[#FF9933] text-white shadow-xs font-bold'
                : 'text-[#7C7464] hover:text-[#2D2D2D] hover:bg-[#F5F1E8]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Desi Fixer (Top Mistakes)</span>
          </button>

          <button
            onClick={() => setActiveTab('diary')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all shrink-0 ${
              activeTab === 'diary'
                ? 'bg-[#FF9933] text-white shadow-xs font-bold'
                : 'text-[#7C7464] hover:text-[#2D2D2D] hover:bg-[#F5F1E8]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Meri Diary ({savedCount})</span>
          </button>

          <button
            onClick={() => setActiveTab('flashcards')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all shrink-0 ${
              activeTab === 'flashcards'
                ? 'bg-[#FF9933] text-white shadow-xs font-bold'
                : 'text-[#7C7464] hover:text-[#2D2D2D] hover:bg-[#F5F1E8]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Flashcards & Quiz</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
