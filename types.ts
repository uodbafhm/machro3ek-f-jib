
export interface BusinessIdea {
  projectName: string;
  description: string;
  whyMorocco: string;
  targetAudience: string;
  bestCity: string;
  capital: string;
  competition: 'ضعيف' | 'متوسط' | 'قوي';
  profitSpeed: string;
  risks: string;
  creativeAngle: string;
  startingSteps: string[];
}

export interface FullBusinessPlan {
  executiveSummary: string;
  marketAnalysis: {
    trends: string[];
    competitors: string;
    swot: { strengths: string[]; weaknesses: string[]; opportunities: string[]; threats: string[] };
  };
  marketingStrategy: {
    channels: string[];
    pricing: string;
    salesPitch: string;
  };
  operationalPlan: {
    equipment: string[];
    timeline90Days: { month1: string; month2: string; month3: string };
    legalStructure: string;
  };
  financialProjections: {
    initialInvestment: string;
    monthlyExpenses: string;
    expectedRevenue: string;
    breakEven: string;
  };
}

export interface IdeationRequest {
  sector?: string;
  budgetRange?: string;
  targetCity?: string;
}
