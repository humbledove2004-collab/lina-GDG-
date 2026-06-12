export interface HealthMetric {
  id: string;
  name: string;
  value: number | string;
  unit: string;
  status: "optimal" | "warning" | "critical";
  iconName: string;
  color: string;
}

export interface MetricLogPoint {
  date: string;
  heartRate: number;
  systolic: number; // For BP
  diastolic: number; // For BP
  bloodGlucose: number;
  sleepHours: number;
  steps: number;
}

export interface Pharmacy {
  id: string;
  name: string;
  distance: number; // computed or base
  latitude: number;
  longitude: number;
  address: string;
  phone: string;
  hours: string;
  features: string[];
  openNow: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface QuestionnaireQuestion {
  id: string;
  text: string;
  options: { label: string; score: number }[];
}

export interface Questionnaire {
  id: string;
  title: string;
  category: string;
  duration: string;
  description: string;
  questions: QuestionnaireQuestion[];
  adviceMatrix: { maxScore: number; text: string; action: string }[];
}
