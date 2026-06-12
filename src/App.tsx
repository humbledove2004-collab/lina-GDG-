import { useState } from "react";
import VitalsTracker from "./components/VitalsTracker";
import QuestionnaireWidget from "./components/QuestionnaireWidget";
import PharmacyLocator from "./components/PharmacyLocator";
import AIConcierge from "./components/AIConcierge";
import { ShieldCheck, Heart, Stethoscope, Sparkles } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"vitals" | "pharmacy">("vitals");
  const [conciergePrompt, setConciergePrompt] = useState<string>("");

  // Handler to bridge Questionnaire results directly with the 24/7 AI Concierge
  const handleSuggestAdvice = (adviceText: string) => {
    setConciergePrompt(adviceText);
    // Auto-scroll screen visually to Concierge on narrow views
    const conciergeElement = document.getElementById("ai-concierge-console");
    if (conciergeElement) {
      conciergeElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f7f2] flex flex-col p-4 md:p-8 font-sans text-[#434343]" id="aurahealth-application-viewport">
      {/* Header component following Natural Tones guideline precisely */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-[#ede9e3] pb-6" id="portal-header">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#6b705c] rounded-full flex items-center justify-center text-white font-bold tracking-wider shadow-sm shrink-0">
            AH
          </div>
          <div>
            <h1 className="text-3xl font-semibold italic text-[#434343] tracking-tight leading-none" style={{ fontFamily: "Georgia, serif" }}>
              AuraHealth
            </h1>
            <p className="text-[10px] uppercase font-bold text-[#a98467] tracking-widest mt-1">
              Patient Care Portal & 24/7 Companion
            </p>
          </div>
        </div>

        {/* Navigation Selector */}
        <nav className="flex items-center gap-6 text-sm font-bold text-[#434343]/80">
          <button
            onClick={() => setActiveTab("vitals")}
            className={`pb-1 border-b-2 transition duration-200 cursor-pointer ${
              activeTab === "vitals" ? "text-[#6b705c] border-[#6b705c]" : "border-transparent opacity-60 hover:opacity-100"
            }`}
          >
            Vitals & Health Analytics
          </button>
          <button
            onClick={() => setActiveTab("pharmacy")}
            className={`pb-1 border-b-2 transition duration-200 cursor-pointer ${
              activeTab === "pharmacy" ? "text-[#6b705c] border-[#6b705c]" : "border-transparent opacity-60 hover:opacity-100"
            }`}
          >
            Pharmacy GPS Radar
          </button>
        </nav>

        {/* Patient Profile Card */}
        <div className="flex items-center gap-3.5 bg-[#ede9e3]/45 border border-[#e5e5df] p-2 rounded-2xl pr-4">
          <div className="w-10 h-10 bg-[#ddbea9] rounded-xl border-2 border-white shadow-xs flex items-center justify-center font-bold text-[#434343] shrink-0">
            ER
          </div>
          <div className="text-left text-xs">
            <p className="font-extrabold text-[#434343] leading-none">Elena Richardson</p>
            <p className="font-bold text-[#a98467] uppercase tracking-widest text-[9px] mt-1">Patient ID: #8820</p>
          </div>
        </div>
      </header>

      {/* Main Grid Content */}
      <main className="grid grid-cols-1 xl:grid-cols-12 gap-8 flex-1" id="portal-dashboard-grid">
        
        {/* Left Side: Vitals/Analytics and Questionnaire Card Column (col-span-8 on desktop) */}
        <section className="xl:col-span-8 flex flex-col gap-8">
          
          {/* Active Primary View Tab Panel (Vitals Analytics vs GPS Pharmacy Finder) */}
          <div className="transition duration-300">
            {activeTab === "vitals" ? (
              <div className="space-y-6">
                <div className="bg-[#ede9e3]/40 border border-[#e5e5df] rounded-[24px] p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="bg-[#6b705c] text-white p-2 rounded-lg">
                      <Stethoscope className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-[#434343]">Clinical Telemetry System Active</h4>
                      <p className="text-xs text-[#a98467] font-semibold">Continuous vitals sync connected to AuraHealth central servers.</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-[#6b705c] bg-white px-2.5 py-1 rounded-full border border-[#ede9e3] uppercase">
                    Sync status: Excellent
                  </span>
                </div>
                <VitalsTracker />
              </div>
            ) : (
              <div className="space-y-4">
                <PharmacyLocator />
              </div>
            )}
          </div>

          {/* Patient Questionnaire Form Series (Always visible on left to support seamless recovery steps) */}
          <div className="transition-all duration-300">
            <QuestionnaireWidget onSuggestAdvice={handleSuggestAdvice} />
          </div>

        </section>

        {/* Right Side: On-Demand Concierge Support & Quick Pharmacy Column (col-span-4 on desktop) */}
        <section className="xl:col-span-4 flex flex-col gap-8">
          
          {/* AI Advisor Chat Lounge */}
          <div className="flex-1 min-h-[460px]">
            <AIConcierge
              initialIncomingPrompt={conciergePrompt}
              onClearPrompt={() => setConciergePrompt("")}
            />
          </div>

          {/* Quick-locator mini card (shows GPS Pharmacy Radar indicator if actively observing vitals) */}
          {activeTab === "vitals" && (
            <div className="bg-white rounded-[32px] p-6 shadow-xs border border-[#e5e5df] flex flex-col gap-4 animate-fadeIn">
              <div className="flex justify-between items-center pb-2 border-b border-[#ede9e3]">
                <h3 className="text-lg font-bold italic text-[#434343]" style={{ fontFamily: "Georgia, serif" }}>
                  Nearby Dispensaries
                </h3>
                <span className="text-xs font-bold text-[#a98467] uppercase tracking-wider">📍 24/7 Access</span>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-2 h-2 bg-[#cb997e] rounded-full mt-1.5 shrink-0" />
                  <div>
                    <h4 className="font-bold text-xs text-[#434343]">Aegis Care 24/7 Pharmacy</h4>
                    <p className="text-[11px] text-[#a98467] leading-tight">0.4 miles away • Drive-thru open</p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 border-t border-[#f8f7f2] pt-2.5">
                  <div className="w-2 h-2 bg-[#6b705c] rounded-full mt-1.5 shrink-0" />
                  <div>
                    <h4 className="font-bold text-xs text-[#434343]">Trinity Rx & Wellness</h4>
                    <p className="text-[11px] text-[#a98467] leading-tight">1.2 miles away • Vaccines & Compounding</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setActiveTab("pharmacy")}
                className="mt-2 bg-[#f8f7f2] hover:bg-[#ede9e3] text-[#6b705c] font-bold py-2.5 rounded-xl text-xs border border-[#e5e5df] transition duration-200 cursor-pointer text-center"
              >
                Launch GPS Finder & Map
              </button>
            </div>
          )}

        </section>

      </main>

      {/* Styled custom footer */}
      <footer className="mt-8 pt-6 border-t border-[#ede9e3] flex flex-col sm:flex-row justify-between items-center gap-4" id="portal-footer">
        <p className="text-[10px] text-[#a98467] uppercase font-bold tracking-widest flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#cb997e]" />
          © AuraHealth Care Systems • Privacy Encrypted • HIPAA Audited Environment
        </p>
        <div className="flex gap-6 text-[10px] font-bold text-[#434343]/60 uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>All Channels Secure</span>
          </div>
          <span>Active Patient Node (SSL)</span>
        </div>
      </footer>
    </div>
  );
}
