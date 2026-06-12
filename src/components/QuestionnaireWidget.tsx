import { useState } from "react";
import { ClipboardList, ArrowRight, CheckCircle, ChevronLeft, Sparkles, RefreshCcw, Info } from "lucide-react";
import { Questionnaire, QuestionnaireQuestion } from "../types";

const CLINICAL_QUESTIONNAIRES: Questionnaire[] = [
  {
    id: "q-1",
    title: "Pain Management Assessment",
    category: "Symptom Tracker",
    duration: "3 mins",
    description: "Identify location, intensity grade, and behavioral interference of current physical pain to optimize palliative care.",
    questions: [
      {
        id: "p1",
        text: "How would you rate your average pain intensity over the past 24 hours?",
        options: [
          { label: "0-2: Mild, easily manageable discomfort", score: 1 },
          { label: "3-5: Moderate, distracting but tolerable", score: 3 },
          { label: "6-8: Severe, severely limiting daily activities", score: 7 },
          { label: "9-10: Extreme, requiring emergency investigation", score: 10 },
        ],
      },
      {
        id: "p2",
        text: "How much has pain interfered with your restorative sleep or ability to fall asleep?",
        options: [
          { label: "Not at all - restful slumber", score: 1 },
          { label: "Mildly - occasional waking", score: 3 },
          { label: "Significantly - waking up recurrently in agony", score: 8 },
        ],
      },
      {
        id: "p3",
        text: "Has this pain been accompanied by any secondary localized swelling, warmth, or direct stiffness?",
        options: [
          { label: "No secondary signs observed", score: 1 },
          { label: "Mild joint stiffening in the morning", score: 3 },
          { label: "Acute swelling, visual redness status", score: 6 },
        ],
      },
    ],
    adviceMatrix: [
      { maxScore: 5, text: "Excellent state. Your pain level is nominal and within normal adaptive boundaries. Maintain current light stretches and baseline activity.", action: "Log routinely this month." },
      { maxScore: 12, text: "Moderate localized distress. Consider soft heat therapy, low-impact restorative movement, and gentle rest blocks.", action: "Inform your attending care provider during your scheduled consult." },
      { maxScore: 24, text: "Elevated discomfort profile indicating active physiological stress. Prioritize quiet recovery, avoid loading joint systems, and consult clinical staff promptly.", action: "Advised to coordinate with clinical staff or use our 24/7 AI Concierge to draft a clinical summary packet." },
    ],
  },
  {
    id: "q-2",
    title: "Dietary Habits & Metabolic Log",
    category: "Nutritional Vital Health",
    duration: "4 mins",
    description: "Evaluate macronutrient quality, hydration consistency, and meal frequency ratios to guide gut microbiome vigor.",
    questions: [
      {
        id: "d1",
        text: "What is your standard average pure hydration volume daily?",
        options: [
          { label: "More than 2.5 Liters (85+ oz)", score: 1 },
          { label: "1.5 to 2.5 Liters (Fluid balance)", score: 2 },
          { label: "Under 1.5 Liters (Risk of mild dehydration)", score: 5 },
        ],
      },
      {
        id: "d2",
        text: "How many servings of high-fiber prebiotic plants (greens, grains, legumes) do you take daily?",
        options: [
          { label: "4+ portions - superb prebiotic microbiome profile", score: 1 },
          { label: "2-3 portions - fair nutritional intake", score: 3 },
          { label: "0-1 portion - fiber-deficient, digestive stress risk", score: 6 },
        ],
      },
      {
        id: "d3",
        text: "How often do you consume highly processed foods, excess sugars, or synthetic preservatives?",
        options: [
          { label: "Rarely or not at all", score: 1 },
          { label: "2-3 times per week as side items", score: 3 },
          { label: "Daily or almost every single meal", score: 6 },
        ],
      },
    ],
    adviceMatrix: [
      { maxScore: 5, text: "Exceptional metabolic balance with high micro-nutrient variety. Hydration indices are fully optimal.", action: "Keep doing what you are doing!" },
      { maxScore: 11, text: "Average nutritional profile. Enhance prebiotic fibers and supplement active daytime water levels by 500ml.", action: "Incorporate one green side salad in your dinner block." },
      { maxScore: 17, text: "Deficiencies detected in metabolic hydration and fiber intake. High processing levels may trigger inner gut inflammation indices.", action: "Consider seeking a dietitian consultation session via our 24/7 portal." },
    ],
  },
];

interface QuestionnaireWidgetProps {
  onSuggestAdvice: (adviceText: string) => void;
}

export default function QuestionnaireWidget({ onSuggestAdvice }: QuestionnaireWidgetProps) {
  const [selectedQ, setSelectedQ] = useState<Questionnaire | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [completedResults, setCompletedResults] = useState<{
    qId: string;
    score: number;
    adviceText: string;
    actionText: string;
  } | null>(null);

  const startSurvey = (q: Questionnaire) => {
    setSelectedQ(q);
    setCurrentQuestionIdx(0);
    setAnswers({});
    setCompletedResults(null);
  };

  const handleSelectOption = (questionId: string, score: number) => {
    const updated = { ...answers, [questionId]: score };
    setAnswers(updated);

    // Auto advance or finish
    if (selectedQ) {
      if (currentQuestionIdx < selectedQ.questions.length - 1) {
        setCurrentQuestionIdx(currentQuestionIdx + 1);
      } else {
        // Complete! Calculate total score
        const total = Object.values(updated).reduce((acc: number, curr: number) => acc + curr, 0);
        const advice = selectedQ.adviceMatrix.find((item) => total <= item.maxScore) || selectedQ.adviceMatrix[selectedQ.adviceMatrix.length - 1];

        setCompletedResults({
          qId: selectedQ.id,
          score: total,
          adviceText: advice.text,
          actionText: advice.action,
        });
      }
    }
  };

  const resetAll = () => {
    setSelectedQ(null);
    setCurrentQuestionIdx(0);
    setAnswers({});
    setCompletedResults(null);
  };

  return (
    <div className="bg-white rounded-[32px] p-6 shadow-sm border border-[#e5e5df] flex flex-col h-full" id="questionnaire-card">
      {!selectedQ ? (
        <div className="flex flex-col h-full justify-between gap-4">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xl font-medium tracking-tight text-[#434343]" style={{ fontFamily: "Georgia, serif" }}>
                Interactive Quality of Care Surveys
              </h3>
              <span className="bg-[#ede9e3] text-[#6b705c] text-xs font-bold px-3 py-1 rounded-full border border-[#e5e5df]">
                {CLINICAL_QUESTIONNAIRES.length} Available
              </span>
            </div>
            <p className="text-sm text-[#a98467] font-medium leading-relaxed">
              Answer targeted assessments to generate custom physiological indicators and receive instant guidance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-2">
            {CLINICAL_QUESTIONNAIRES.map((q) => (
              <div
                key={q.id}
                onClick={() => startSurvey(q)}
                className="group cursor-pointer bg-[#f8f7f2] hover:bg-[#ede9e3]/60 p-4 rounded-2xl border border-[#e5e5df] transition duration-200 flex flex-col justify-between"
                id={`survey-link-${q.id}`}
              >
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] font-bold text-[#a98467] uppercase tracking-wider">{q.category}</span>
                    <span className="text-xs text-neutral-400 font-sans">{q.duration}</span>
                  </div>
                  <h4 className="font-bold text-sm text-[#434343] group-hover:text-[#6b705c] transition duration-150">
                    {q.title}
                  </h4>
                  <p className="text-xs text-[#434343]/70 mt-1 line-clamp-2 leading-relaxed">
                    {q.description}
                  </p>
                </div>

                <div className="flex items-center gap-1 mt-4 text-[11px] font-bold text-[#6b705c] self-end group-hover:translate-x-1 transition duration-150">
                  <span>Start Survey</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#f8f7f2] border border-[#e5e5df] p-3 rounded-xl flex items-center gap-2.5">
            <Info className="w-4 h-4 text-[#a98467] shrink-0" />
            <p className="text-xs text-[#434343]/80 italic">
              All results are securely compiled onto your medical record board for care providers.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col h-full justify-between" id="active-survey-canvas">
          {/* Header */}
          <div className="pb-4 border-b border-[#ede9e3] flex justify-between items-center">
            <div>
              <button
                onClick={resetAll}
                className="text-xs font-semibold text-[#6b705c] hover:text-[#434343] flex items-center gap-1 transition"
              >
                <ChevronLeft className="w-4 h-4" />
                Back to Surveys
              </button>
              <h4 className="font-bold text-base text-[#434343] mt-1 italic font-serif" style={{ fontFamily: "Georgia, serif" }}>
                {selectedQ.title}
              </h4>
            </div>

            <div className="text-right">
              <span className="text-xs font-bold text-[#a98467] uppercase tracking-widest bg-[#f8f7f2] px-2.5 py-1 rounded-md border border-[#e5e5df]">
                {!completedResults
                  ? `Question ${currentQuestionIdx + 1}/${selectedQ.questions.length}`
                  : "Complete"}
              </span>
            </div>
          </div>

          {/* Core Questionnaire Card Area */}
          {!completedResults ? (
            <div className="flex-1 py-6 flex flex-col justify-center">
              <div className="bg-[#f8f7f2] border border-[#e5e5df] p-5 rounded-2xl mb-5 shadow-xs">
                <p className="text-base font-medium text-[#434343] leading-relaxed">
                  {selectedQ.questions[currentQuestionIdx].text}
                </p>
              </div>

              <div className="space-y-2.5">
                {selectedQ.questions[currentQuestionIdx].options.map((opt, oIdx) => (
                  <button
                    key={oIdx}
                    onClick={() => handleSelectOption(selectedQ.questions[currentQuestionIdx].id, opt.score)}
                    className="w-full text-left bg-white hover:bg-[#ede9e3] active:bg-[#ede9e3] border border-[#e5e5df] p-3.5 rounded-xl text-xs font-semibold text-[#434343] transition duration-150 flex items-center justify-between"
                  >
                    <span>{opt.label}</span>
                    <div className="w-5 h-5 rounded-full border border-[#a98467]/30 flex items-center justify-center text-[10px] text-[#6b705c] bg-neutral-50 shrink-0">
                      Select
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 py-5 flex flex-col justify-between gap-5 text-center">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-[#ede9e3] border border-[#e5e5df] rounded-full flex items-center justify-center text-[#6b705c] mb-3">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h4 className="text-[#6b705c] font-serif italic text-xl" style={{ fontFamily: "Georgia, serif" }}>
                  Survey Registered
                </h4>
                <div className="mt-2 bg-[#f8f7f2] border border-[#e5e5df] px-4 py-1.5 rounded-full inline-flex items-center gap-1.5 text-xs text-[#a98467] font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  Cumulative Score Index: {completedResults.score}
                </div>
              </div>

              <div className="bg-[#ede9e3]/60 border border-[#e5e5df] rounded-2xl p-4 text-left max-w-md mx-auto">
                <span className="text-[10px] font-bold text-[#6b705c] uppercase tracking-widest block mb-1">
                  Automated Care Guidance
                </span>
                <p className="text-xs text-[#434343] leading-relaxed font-serif italic mb-3">
                  "{completedResults.adviceText}"
                </p>
                <div className="text-xs bg-white border border-[#e5e5df] p-2.5 rounded-xl font-bold text-[#a98467] flex items-center gap-1.5 leading-relaxed">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#cb997e]" />
                  <span>Next Action Profile: {completedResults.actionText}</span>
                </div>
              </div>

              <div className="flex gap-3 justify-center max-w-sm mx-auto w-full">
                <button
                  onClick={resetAll}
                  className="flex-1 bg-[#f8f7f2] hover:bg-[#ede9e3] text-[#434343] border border-[#e5e5df] text-xs font-bold py-2.5 rounded-xl transition duration-150 flex items-center justify-center gap-1.5"
                >
                  <RefreshCcw className="w-3.5 h-3.5" />
                  Retake Survey
                </button>
                <button
                  onClick={() => {
                    // Send to Concierge proxy automatically!
                    onSuggestAdvice(
                      `I just completed the ${selectedQ.title} with a physical score index of ${completedResults.score}. The system advised me: "${completedResults.adviceText}" with proposed action: "${completedResults.actionText}". Could you evaluate my scenario and provide a clinical feedback summary?`
                    );
                  }}
                  className="flex-1 bg-[#6b705c] hover:bg-[#6b705c]/90 text-white shadow-xs text-xs font-bold py-2.5 rounded-xl transition duration-150 flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#ddbea9]" />
                  Sync to AI Concierge
                </button>
              </div>
            </div>
          )}

          {/* Footer Bar */}
          {!completedResults && (
            <div className="pt-3 border-t border-[#ede9e3] flex justify-between items-center">
              <span className="text-[10px] text-[#a98467] uppercase font-bold tracking-wider">
                Progress Status
              </span>
              <div className="w-24 bg-[#ede9e3] h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#6b705c] h-full transition-all duration-300"
                  style={{ width: `${((currentQuestionIdx) / selectedQ.questions.length) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
