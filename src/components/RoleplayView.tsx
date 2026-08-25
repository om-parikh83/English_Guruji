import React from 'react';
import { ROLEPLAY_SCENARIOS } from '../data/learningData';
import { RoleplayScenario, GoalTrack } from '../types';
import { Briefcase, Calendar, Coffee, ShoppingBag, Users, Plane, ArrowRight, Play } from 'lucide-react';

interface RoleplayViewProps {
  onSelectScenario: (scenario: RoleplayScenario) => void;
  activeScenarioId?: string | null;
}

export const RoleplayView: React.FC<RoleplayViewProps> = ({ onSelectScenario, activeScenarioId }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Briefcase':
        return <Briefcase className="w-5 h-5 text-[#FF9933]" />;
      case 'Calendar':
        return <Calendar className="w-5 h-5 text-[#FF9933]" />;
      case 'Coffee':
        return <Coffee className="w-5 h-5 text-[#FF9933]" />;
      case 'ShoppingBag':
        return <ShoppingBag className="w-5 h-5 text-[#FF9933]" />;
      case 'Users':
        return <Users className="w-5 h-5 text-[#FF9933]" />;
      case 'Plane':
        return <Plane className="w-5 h-5 text-[#FF9933]" />;
      default:
        return <Briefcase className="w-5 h-5 text-[#FF9933]" />;
    }
  };

  const getTrackBadge = (track: GoalTrack) => {
    switch (track) {
      case 'job':
        return <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5F1E8] text-[#7C7464] border border-[#E8E4D8]">Job & Office</span>;
      case 'daily':
        return <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5F1E8] text-[#7C7464] border border-[#E8E4D8]">Daily Life</span>;
      case 'fluency':
        return <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5F1E8] text-[#7C7464] border border-[#E8E4D8]">Fluency & Confidence</span>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-[#FAF8F2] rounded-3xl p-6 sm:p-8 border border-[#EEEAE0] shadow-2xs">
        <div className="max-w-xl">
          <span className="text-[10px] uppercase font-bold text-[#A69F90] tracking-[0.2em] mb-2 block">
            Real Situation Roleplay
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#2D2D2D] tracking-tight">
            Roleplay Mode: Asli Duniya Me Angrezi Bolo 🎭
          </h2>
          <p className="text-sm text-[#7C7464] mt-2 leading-relaxed">
            Guru ji banenge doosra person (jaise HR Manager ya Waiter). Aap reply do, aur Guru ji turant check karke 3-step me batayenge ki kya sahi hai.
          </p>
        </div>
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ROLEPLAY_SCENARIOS.map((scenario) => {
          const isActive = activeScenarioId === scenario.id;
          return (
            <div
              key={scenario.id}
              onClick={() => onSelectScenario(scenario)}
              className={`group p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden bg-white shadow-2xs hover:shadow-md hover:border-[#FF9933] ${
                isActive ? 'ring-2 ring-[#FF9933] border-[#FF9933] bg-[#FAF8F2]' : 'border-[#EEEAE0]'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5F1E8] flex items-center justify-center shrink-0 border border-[#E8E4D8]">
                  {getIcon(scenario.icon)}
                </div>
                <div>{getTrackBadge(scenario.track)}</div>
              </div>

              <h3 className="font-bold text-[#2D2D2D] text-base group-hover:text-[#FF9933] transition-colors">
                {scenario.title}
              </h3>
              <p className="text-xs font-semibold text-[#FF9933] mb-2">{scenario.hinglishTitle}</p>
              <p className="text-xs text-[#7C7464] leading-relaxed mb-4">{scenario.description}</p>

              <div className="bg-[#FAF8F2] rounded-xl p-3 border border-[#EEEAE0] text-xs mb-4">
                <span className="font-semibold text-[#7C7464] block mb-1 text-[11px] uppercase tracking-wider">Pehla Sawal:</span>
                <span className="italic text-[#2D2D2D] font-medium">"{scenario.firstQuestion}"</span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#EEEAE0]">
                <span className="text-xs font-medium text-[#A69F90] flex items-center gap-1">
                  <Play className="w-3.5 h-3.5 text-[#FF9933] fill-[#FF9933]" /> 1-on-1 Practice
                </span>
                <button className="flex items-center gap-1 text-xs font-bold text-[#FF9933] group-hover:translate-x-0.5 transition-transform">
                  <span>Start Roleplay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
