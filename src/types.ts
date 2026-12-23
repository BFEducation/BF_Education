export type ClassName = '4AM1' | '4AM2' | '4AM3' | '4AM4';

export type ProjectId = 'P01' | 'P02' | 'P03';
export type SequenceId = 'S01' | 'S02' | 'S03' | 'S04' | 'S05' | 'S06' | 'S07';

export type TeacherPose = 'wave' | 'book' | 'think' | 'thumb' | 'cheer';

export type ChipCategory =
  | 'opinion'
  | 'connecteur'
  | 'exemple'
  | 'ressource'
  | 'conclusion'
  | 'lexique';

export interface WordChip {
  id: string;
  label: string;
  category: ChipCategory;
  hintAr?: string;
}

export interface ToolboxItem {
  titleFr: string;
  titleAr: string;
  ruleFr: string;
  ruleAr: string;
  examples: string[];
}

export interface IdeaItem {
  scope: 'national' | 'local';
  labelFr: string;
  labelAr: string;
  argumentFr: string;
  exampleFr: string;
}

export interface WritingTopic {
  id: string;
  scope: 'national' | 'local';
  titleFr: string;
  titleAr: string;
  promptFr: string;
  promptAr: string;
  starterIntroFr: string;
}

export interface Stage1ReorderExercise {
  id: string;
  type: 'reorder';
  part: 'these' | 'argument' | 'exemple' | 'conclusion';
  instructionFr: string;
  instructionAr: string;
  chunks: string[];
  correctOrder: string[];
  hintAr: string;
  targetCue: string;
}

export interface Stage1ChoiceExercise {
  id: string;
  type: 'choice';
  part: 'these' | 'argument' | 'exemple' | 'conclusion';
  instructionFr: string;
  instructionAr: string;
  sentenceTemplate: string; // uses ___ placeholder
  options: string[];
  correctOption: string;
  hintAr: string;
  explanationFr: string;
}

export type Stage1Exercise = Stage1ReorderExercise | Stage1ChoiceExercise;

export interface SequenceData {
  id: SequenceId;
  number: string;
  projectId: ProjectId;
  titleFr: string;
  titleAr: string;
  objectiveFr: string;
  objectiveAr: string;
  grammarBadgeFr: string;
  grammarBadgeAr: string;
  color: string;
  imageFile: string;
  toolbox: ToolboxItem[];
  ideas: IdeaItem[];
  topics: WritingTopic[];
  stage1: Stage1Exercise[];
  stage2Guidance: {
    introPromptFr: string;
    introPromptAr: string;
    argPromptFr: string;
    argPromptAr: string;
    conclusionPromptFr: string;
    conclusionPromptAr: string;
  };
  chips: WordChip[];
  resourceLabelFr: string;
  resourceLabelAr: string;
}

export interface ProjectData {
  id: ProjectId;
  number: string;
  titleFr: string;
  titleAr: string;
  subtitleFr: string;
  subtitleAr: string;
  color: string;
  sequences: SequenceId[];
  certificateTitleFr: string;
  certificateTitleAr: string;
}

export interface StudentProfile {
  id: string;
  full_name: string;
  class_name: ClassName;
  pin: string;
  xp: number;
  badges: SequenceId[];
  created_at?: string;
}

export interface SequenceProgress {
  sequence_id: SequenceId;
  stage1_completed: boolean;
  stage2_completed: boolean;
  stage3_completed: boolean;
  stage1_stars: number;
  stage2_stars: number;
  stage3_stars: number;
  best_score?: number;
  common_issues: string[];
}

export interface TextSubmission {
  id: string;
  student_id: string;
  student_name?: string;
  class_name?: ClassName;
  sequence_id: SequenceId;
  topic_title: string;
  intro_text: string;
  body_text: string;
  conclusion_text: string;
  full_text: string;
  local_score: number;
  checklist_json: CheckerResult;
  detected_issues: string[];
  teacher_feedback?: string | null;
  teacher_score?: number | null;
  created_at: string;
  synced: boolean;
}

export interface Stage3Sections {
  intro: string;
  arg1: string;
  arg2: string;
  arg3: string;
  conclusion: string;
}

export interface Stage2Sections {
  intro: string;
  argBlock: string;
  conclusion: string;
}

export type CheckStatus = 'pass' | 'warn' | 'fail';

export interface CheckCriterion {
  id: string;
  labelFr: string;
  labelAr: string;
  status: CheckStatus;
  hintFr: string;
  hintAr: string;
  detectedCues: string[];
  points: number;
  maxPoints: number;
}

export interface ScoreBreakdown {
  pertinence: number; // /5
  coherence: number; // /6
  ressources: number; // /5
  langue: number; // /4
  total: number; // /20
}

export interface CheckerResult {
  passed: boolean;
  wordCount: number;
  score: ScoreBreakdown;
  criteria: CheckCriterion[];
  detectedIssues: string[];
  detectedCues: string[];
  summaryFr: string;
  summaryAr: string;
}

export interface QueueItem {
  id: string;
  type: 'progress' | 'submission';
  payload: Record<string, unknown>;
  createdAt: string;
}
