export type AngleMode = 'deg' | 'rad' | 'grad';
export type NotationMode = 'normal' | 'sci' | 'eng';
export type ActiveTab = 'calculator' | 'grapher' | 'assistant' | 'converter' | 'constants';

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  angleMode: AngleMode;
  isAiSolved?: boolean;
}

export interface AIStep {
  stepNumber: number;
  title: string;
  explanation: string;
  mathExpression: string;
  intermediateResult?: string;
}

export interface AISolveResult {
  summaryAnswer: string;
  calculatorExpression: string;
  category: string;
  steps: AIStep[];
  rulesUsed: string[];
  alternativeForms?: string[];
  followUpSuggestions?: string[];
}

export interface FormulaVariable {
  symbol: string;
  label: string;
  defaultValue: number;
  unit?: string;
}

export interface FormulaItem {
  name: string;
  description: string;
  formulaDisplay: string;
  calculatorTemplate: string;
  category?: string;
  variables: FormulaVariable[];
}

export interface ScientificConstant {
  symbol: string;
  name: string;
  value: number;
  unit: string;
  description: string;
  category: 'Physics' | 'Math' | 'Chemistry' | 'Astronomy';
}
