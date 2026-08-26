export type GoalTrack = 'job' | 'daily' | 'fluency' | 'interview' | 'abroad';

export type NovaMode =
  | 'level_test'
  | 'roleplay'
  | 'grammar_check'
  | 'vocab'
  | 'listening'
  | 'normal_chat';

export interface PronunciationReport {
  score: number;
  fluency: 'Fast' | 'Good' | 'Slow';
  mistake_word: string;
  how_to_say: string;
  better_sentence: string;
}

export interface FeedbackData {
  user_sentence: string;
  is_correct: boolean;
  corrected_sentence: string;
  hindi_meaning: string;
  grammar_rule_hinglish: string;
  mistake_breakdown?: string;
  next_practice_sentence_hindi?: string;
  roleplay_reply?: string;
  encouragement: string;
  pronunciation_tip?: string;
  better_alternative?: string;
  score?: number;
  mistake_tag?: string;
  mode?: NovaMode;
}

export interface VocabCard {
  word: string;
  matlab: string;
  sentence: string;
  trick: string;
}

export interface ListeningItem {
  englishSentence: string;
  hindiMeaning: string;
  audioHint?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'guru' | 'user';
  text: string;
  feedback?: FeedbackData;
  timestamp: string;
  isRoleplay?: boolean;
  photoUrl?: string;
}

export interface RoleplayScenario {
  id: string;
  title: string;
  hinglishTitle: string;
  icon: string;
  track: GoalTrack;
  description?: string;
  initialGuruPrompt?: string;
  firstQuestion: string;
  suggestedStarters?: string[];
  level?: 'Beginner' | 'Intermediate' | 'Advanced';
  promptContext?: string;
}

export interface PhotoLessonData {
  identified_scene: string;
  guru_note: string;
  practical_sentences: Array<{
    english: string;
    hindi: string;
    hinglish_tip: string;
    pronunciation?: string;
  }>;
  key_vocabulary: Array<{
    word: string;
    meaning_hindi: string;
    example?: string;
  }>;
  practice_challenge_hindi: string;
}

export interface SavedSentence {
  id: string;
  english: string;
  hindi: string;
  rule: string;
  savedAt: string;
  isMastered?: boolean;
  desiMistake?: string;
  context?: string;
  masteryScore?: number;
}

export interface CommonIndianMistake {
  id: string;
  desiWrong: string;
  correctEnglish: string;
  hindiMeaning: string;
  whyWrongHinglish: string;
  category: 'office' | 'daily' | 'slang' | 'grammar';
  audioNote?: string;
}
