import React, { useState } from 'react';
import { Camera, Upload, Sparkles, Volume2, ArrowRight, Image as ImageIcon, CheckCircle, Lightbulb, BookOpen } from 'lucide-react';
import { PhotoLessonData } from '../types';
import { speakText } from '../utils/audioUtils';

interface PhotoLearningViewProps {
  onPracticeChallenge: (challengeHindi: string) => void;
  speechRate?: number;
  speechLang?: string;
}

const SAMPLE_PRESETS = [
  {
    title: '☕ Coffee & Cafe',
    description: 'Cafe me order aur seating ke liye spoken phrases',
    url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&auto=format&fit=crop&q=80',
  },
  {
    title: '💻 Laptop & Office Desk',
    description: 'Workplace, meetings aur emails ke sentences',
    url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=600&auto=format&fit=crop&q=80',
  },
  {
    title: '🍽️ Restaurant Menu',
    description: 'Khana mangwane aur bill maangne ki English',
    url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80',
  },
  {
    title: '✈️ Airport & Travel',
    description: 'Flights, luggage aur boarding ke phrases',
    url: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&auto=format&fit=crop&q=80',
  },
];

export const PhotoLearningView: React.FC<PhotoLearningViewProps> = ({
  onPracticeChallenge,
  speechRate = 0.9,
  speechLang = 'en-IN',
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(SAMPLE_PRESETS[0].url);
  const [isLoading, setIsLoading] = useState(false);
  const [lessonData, setLessonData] = useState<PhotoLessonData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activePlayingIndex, setActivePlayingIndex] = useState<number | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setSelectedImage(base64);
      analyzeImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async (imageSource: string) => {
    setIsLoading(true);
    setError(null);
    setLessonData(null);

    try {
      let base64Data = imageSource;
      if (imageSource.startsWith('http')) {
        const resp = await fetch(imageSource);
        const blob = await resp.blob();
        base64Data = await new Promise((resolve) => {
          const r = new FileReader();
          r.onloadend = () => resolve(r.result as string);
          r.readAsDataURL(blob);
        });
      }

      const response = await fetch('/api/guru/analyze-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Data,
          contextPrompt: 'Teach practical spoken English for everyday Indians based on this scene.',
        }),
      });

      const json = await response.json();
      if (!response.ok || !json.success) {
        throw new Error(json.error || 'Failed to analyze image');
      }

      setLessonData(json.data);
    } catch (err: any) {
      console.error(err);
      setError('Photo analyze karne me dikkat aayi. Kripya doosri photo try kare.');
    } finally {
      setIsLoading(false);
    }
  };

  const playSentenceAudio = (sentence: string, index: number) => {
    setActivePlayingIndex(index);
    speakText(sentence, {
      rate: speechRate,
      lang: speechLang,
      onEnd: () => setActivePlayingIndex(null),
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-[#FAF8F2] rounded-3xl p-6 sm:p-8 border border-[#EEEAE0] shadow-2xs">
        <span className="text-[10px] uppercase font-bold text-[#A69F90] tracking-[0.2em] mb-2 block">
          Visual English Learning
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-[#2D2D2D] tracking-tight flex items-center gap-2">
          <span>Photo Se Sikho: Dekh ke Angrezi Bolo! 📸</span>
        </h2>
        <p className="text-sm text-[#7C7464] mt-2 leading-relaxed">
          Kisi bhi cheez ki photo upload karo (jaise restaurant menu, office desk, coffee cup, grocery bill). Guru ji aapko is situation me bole jaane wale 4 practical sentences sikhayenge!
        </p>
      </div>

      {/* Upload and Sample Presets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Left Column: Image Selector / Uploader */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-4 border border-[#EEEAE0] shadow-2xs space-y-3">
            <h3 className="font-bold text-[#2D2D2D] text-sm flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-[#FF9933]" />
              <span>Photo Chuno ya Upload Karo</span>
            </h3>

            {/* Custom Upload Button */}
            <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-[#E8E4D8] hover:border-[#FF9933] rounded-xl hover:bg-[#FAF8F2] cursor-pointer transition-colors text-center group">
              <Upload className="w-6 h-6 text-[#FF9933] mb-1 group-hover:-translate-y-0.5 transition-transform" />
              <span className="text-xs font-bold text-[#2D2D2D]">Apni Photo Upload Karo</span>
              <span className="text-[11px] text-[#A69F90]">JPG, PNG ya Camera</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>

            {/* Sample Scenes */}
            <div className="space-y-2 pt-2 border-t border-[#EEEAE0]">
              <span className="text-xs font-semibold text-[#7C7464] block">Sample Scenes:</span>
              <div className="space-y-1.5">
                {SAMPLE_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedImage(preset.url);
                      analyzeImage(preset.url);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all ${
                      selectedImage === preset.url
                        ? 'border-[#FF9933] bg-[#FAF8F2] text-[#2D2D2D] font-bold shadow-2xs'
                        : 'border-[#EEEAE0] hover:bg-[#FAF8F2] text-[#7C7464]'
                    }`}
                  >
                    <div className="font-bold">{preset.title}</div>
                    <div className="text-[10px] text-[#A69F90] font-normal">{preset.description}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active Image Preview */}
          {selectedImage && (
            <div className="rounded-2xl overflow-hidden border border-[#EEEAE0] bg-black/5 relative aspect-video shadow-xs">
              <img
                src={selectedImage}
                alt="Selected"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-2 left-2 right-2 bg-black/60 backdrop-blur-xs text-white p-2 rounded-xl text-xs flex items-center justify-between">
                <span className="text-[11px] font-medium">Selected Photo</span>
                <button
                  onClick={() => analyzeImage(selectedImage)}
                  disabled={isLoading}
                  className="px-3 py-1 bg-[#FF9933] hover:bg-[#e68524] disabled:opacity-50 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 transition-colors"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{isLoading ? 'Analyzing...' : 'Angrezi Sikho'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: AI Lesson Output */}
        <div className="md:col-span-2 space-y-4">
          {isLoading && (
            <div className="bg-white rounded-3xl p-10 border border-[#EEEAE0] text-center space-y-4 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#F5F1E8] text-[#FF9933] flex items-center justify-center mx-auto animate-bounce border border-[#E8E4D8]">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-[#2D2D2D] text-base">Guru ji photo dekh rahe hain...</h3>
                <p className="text-xs text-[#7C7464] mt-1">
                  Scene identify karke daily conversation ke sentences taiyaar ho rahe hai!
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-[#FFF0F0] border border-[#FEE2E2] rounded-2xl p-4 text-[#DC2626] text-xs font-medium">
              {error}
            </div>
          )}

          {!isLoading && !lessonData && !error && (
            <div className="bg-white rounded-3xl p-8 border border-[#EEEAE0] text-center space-y-3 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-[#F5F1E8] text-[#FF9933] flex items-center justify-center mx-auto border border-[#E8E4D8]">
                <ImageIcon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-[#2D2D2D] text-base">Kisi photo ko select kare</h3>
              <p className="text-xs text-[#7C7464] max-w-sm mx-auto">
                Left side se sample photo select kare ya apni photo upload kare, Guru ji turant 3-4 real spoken sentences sikhayenge.
              </p>
              <button
                onClick={() => analyzeImage(selectedImage || SAMPLE_PRESETS[0].url)}
                className="px-4 py-2 bg-[#FF9933] hover:bg-[#e68524] text-white rounded-full text-xs font-bold shadow-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Is Photo Se Angrezi Sikho</span>
              </button>
            </div>
          )}

          {lessonData && (
            <div className="space-y-4 animate-fadeIn">
              {/* Scene Summary */}
              <div className="bg-white rounded-2xl p-4 border border-[#EEEAE0] shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#A69F90] bg-[#FAF8F2] px-2.5 py-0.5 rounded-full border border-[#E8E4D8]">
                    Identified Scene
                  </span>
                  <span className="text-xs font-bold text-[#2D2D2D]">{lessonData.identified_scene}</span>
                </div>
                <p className="text-xs text-[#4A4A4A] leading-relaxed font-medium bg-[#FAF8F2] p-3 rounded-xl border border-[#EEEAE0]">
                  {lessonData.guru_note}
                </p>
              </div>

              {/* 4 Practical Spoken Sentences */}
              <div className="bg-white rounded-2xl p-5 border border-[#EEEAE0] shadow-2xs space-y-3">
                <h4 className="font-bold text-[#2D2D2D] text-sm flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>Is Scene Me Ye 4 Sentences Bolo:</span>
                </h4>

                <div className="space-y-2.5">
                  {lessonData.practical_sentences.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-[#FAF8F2] hover:bg-white rounded-xl border border-[#EEEAE0] transition-all space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-[#1A1A1A]">
                          {idx + 1}. "{item.english}"
                        </p>
                        <button
                          onClick={() => playSentenceAudio(item.english, idx)}
                          className={`px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 shrink-0 ${
                            activePlayingIndex === idx
                              ? 'bg-[#FF9933] text-white'
                              : 'bg-[#F5F1E8] text-[#7C7464] hover:bg-[#EEEAE0]'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Suno</span>
                        </button>
                      </div>

                      <p className="text-xs text-[#4A4A4A] font-medium pl-3">
                        👉 <span className="font-semibold">Hindi:</span> {item.hindi}
                      </p>

                      <p className="text-[11px] text-[#7C7464] pl-3 italic">
                        💡 <span className="font-semibold">Kab bole:</span> {item.hinglish_tip}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Vocabulary */}
              {lessonData.key_vocabulary?.length > 0 && (
                <div className="bg-white rounded-2xl p-4 border border-[#EEEAE0] shadow-2xs space-y-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-[#A69F90] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#FF9933]" />
                    <span>Zaruri Shabd (Vocabulary):</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {lessonData.key_vocabulary.map((vocab, vIdx) => (
                      <div key={vIdx} className="p-2.5 bg-[#FAF8F2] rounded-xl border border-[#EEEAE0] text-xs">
                        <div className="font-bold text-[#FF9933]">{vocab.word}</div>
                        <div className="text-[#2D2D2D] font-medium text-[11px]">{vocab.meaning_hindi}</div>
                        {vocab.example && (
                          <div className="text-[#A69F90] text-[10px] italic mt-0.5 truncate">
                            {vocab.example}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Practice Challenge */}
              {lessonData.practice_challenge_hindi && (
                <div className="bg-[#FAF8F2] border border-[#EEEAE0] rounded-2xl p-4 text-[#2D2D2D] shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold uppercase tracking-wider bg-[#F5F1E8] border border-[#E8E4D8] px-2.5 py-0.5 rounded-full text-[#7C7464]">
                      Live Challenge
                    </span>
                    <span className="text-[#FF9933] font-bold">+20 XP Star</span>
                  </div>
                  <h4 className="text-sm font-bold text-[#2D2D2D]">
                    Ab is photo ke liye is sentence ka English banao:
                  </h4>
                  <p className="text-base font-extrabold text-[#1A1A1A] bg-white p-3 rounded-xl border border-[#EEEAE0]">
                    "{lessonData.practice_challenge_hindi}"
                  </p>
                  <button
                    onClick={() => onPracticeChallenge(lessonData.practice_challenge_hindi)}
                    className="w-full py-2 bg-[#FF9933] hover:bg-[#e68524] text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <span>Guru ji se Chat Me Check Karwao</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
