
export interface ComparisonResult {
  originalLine: string;
  subLine?: string;
  errorFound: string;
  suggestedFix: string;
  grammarExplanation: string;
}

export type AppMode = 'comparison' | 'direct';
export type InputType = 'image' | 'text';

export interface InputData {
  type: InputType;
  content: string; // Base64 for image, plain string for text
}

export interface AppState {
  mode: AppMode;
  input1: InputData;
  input2: InputData;
  results: ComparisonResult[];
  isProcessing: boolean;
  error: string | null;
}
