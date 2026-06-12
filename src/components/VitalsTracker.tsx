import { useState, FormEvent } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { Activity, Heart, Flame, Moon, Plus, CheckCircle2, AlertTriangle, ChevronRight, ActivitySquare } from "lucide-react";
import { HealthMetric, MetricLogPoint } from "../types";

// Pre-seeded 7 days of realistic physiological logs
const INITIAL_LOGS: MetricLogPoint[] = [
  { date: "Jun 06", heartRate: 72, systolic: 118, diastolic: 76, bloodGlucose: 94, sleepHours: 7.2, steps: 8400 },
  { date: "Jun 07", heartRate: 74, systolic: 122, diastolic: 78, bloodGlucose: 105, sleepHours: 6.8, steps: 9100 },
  { date: "Jun 08", heartRate: 68, systolic: 115, diastolic: 74, bloodGlucose: 88, sleepHours: 8.0, steps: 10400 },
  { date: "Jun 09", heartRate: 81, systolic: 130, diastolic: 85, bloodGlucose: 125, sleepHours: 5.5, steps: 6200 }, // stress day
  { date: "Jun 10", heartRate: 75, systolic: 121, diastolic: 79, bloodGlucose: 99, sleepHours: 7.0, steps: 8900 },
  { date: "Jun 11", heartRate: 71, systolic: 119, diastolic: 77, bloodGlucose: 92, sleepHours: 7.4, steps: 11200 },
  { date: "Jun 12", heartRate: 70, systolic: 117, diastolic: 75, bloodGlucose: 90, sleepHours: 7.8, steps: 9800 },
];

export default function VitalsTracker() {
  const [logs, setLogs] = useState<MetricLogPoint[]>(INITIAL_LOGS);
  const [showLogModal, setShowLogModal] = useState(false);
  const [selectedChart, setSelectedChart] = useState<"cardio" | "glucose" | "lifestyle">("cardio");

  // Input states for new vital logs
  const [formHeartRate, setFormHeartRate] = useState("72");
  const [formSystolic, setFormSystolic] = useState("120");
  const [formDiastolic, setFormDiastolic] = useState("80");
  const [formGlucose, setFormGlucose] = useState("95");
  const [formSleep, setFormSleep] = useState("7.5");
  const [formSteps, setFormSteps] = useState("8500");

  const handleAddLog = (e: FormEvent) => {
    e.preventDefault();
    const today = new Date();
    const dateStr = today.toLocaleDateString("en-US", { month: "short", day: "2-digit" });

    const newLogPoint: MetricLogPoint = {
      date: dateStr,
      heartRate: parseInt(formHeartRate) || 72,
      systolic: parseInt(formSystolic) || 120,
      diastolic: parseInt(formDiastolic) || 80,
      bloodGlucose: parseInt(formGlucose) || 95,
      sleepHours: parseFloat(formSleep) || 7.0,
      steps: parseInt(formSteps) || 8000,
    };

    setLogs([...logs, newLogPoint]);
    setShowLogModal(false);
  };

  // Extract the latest values for current cards
  const latest = logs[logs.length - 1];

  // Helper to determine status and ranges matched with Natural Tones palettes
  const getHeartRateStatus = (hr: number): HealthMetric => {
    let status: "optimal" | "warning" | "critical" = "optimal";
    if (hr < 60 || hr > 100) status = "warning";
    if (hr > 120) status = "critical";
    return {
      id: "hr",
      name: "Resting Heart Rate",
      value: hr,
      unit: "bpm",
      status,
      iconName: "Heart",
      color: "text-[#cb997e] bg-[#f8f7f2] border-[#e5e5df]",
    };
  };

  const getBloodPressureStatus = (sys: number, dia: number): HealthMetric => {
    let status: "optimal" | "warning" | "critical" = "optimal";
    if (sys >= 130 || dia >= 85) status = "warning";
    if (sys >= 140 || dia >= 90) status = "critical";
    return {
      id: "bp",
      name: "Blood Pressure",
      value: `${sys}/${dia}`,
      unit: "mmHg",
      status,
      iconName: "Activity",
      color: "text-[#6b705c] bg-[#f8f7f2] border-[#e5e5df]",
    };
  };

  const getGlucoseStatus = (gl: number): HealthMetric => {
    let status: "optimal" | "warning" | "critical" = "optimal";
    if (gl > 120 || gl < 70) status = "warning";
    if (gl > 150) status = "critical";
    return {
      id: "gl",
      name: "Blood Glucose",
      value: gl,
      unit: "mg/dL",
      status,
      iconName: "Flame",
      color: "text-[#a98467] bg-[#f8f7f2] border-[#e5e5df]",
    };
  };

  const getStepsStatus = (st: number): HealthMetric => {
    let status: "optimal" | "warning" | "critical" = "optimal";
    if (st < 5000) status = "warning";
    return {
      id: "steps",
      name: "Daily Activity",
      value: st.toLocaleString(),
      unit: "Steps",
      status,
      iconName: "ActivitySquare",
      color: "text-[#6b705c] bg-[#f8f7f2] border-[#e5e5df]",
    };
  };

  const metrics: HealthMetric[] = [
    getHeartRateStatus(latest.heartRate),
    getBloodPressureStatus(latest.systolic, latest.diastolic),
    getGlucoseStatus(latest.bloodGlucose),
    getStepsStatus(latest.steps),
  ];

  return (
    <div className="space-y-6 animate-fadeIn" id="vitals-dashboard-root">
      {/* Overview Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <div
            key={metric.id}
            className="bg-white rounded-[24px] border border-[#e5e5df] shadow-xs p-5 flex flex-col justify-between hover:scale-[1.01] transition-transform duration-200"
            id={`metric-card-${metric.id}`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-bold text-[#a98467] uppercase tracking-wider">{metric.name}</p>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-3xl font-bold font-serif text-[#434343]" style={{ fontFamily: "Georgia, serif" }}>
                    {metric.value}
                  </span>
                  <span className="text-xs font-semibold italic text-[#434343]/65">{metric.unit}</span>
                </div>
              </div>

              <div className={`p-2.5 rounded-xl border ${metric.color}`}>
                {metric.iconName === "Heart" && <Heart className="w-5 h-5 shrink-0 text-[#cb997e]" />}
                {metric.iconName === "Activity" && <Activity className="w-5 h-5 shrink-0 text-[#6b705c]" />}
                {metric.iconName === "Flame" && <Flame className="w-5 h-5 shrink-0 text-[#a98467]" />}
                {metric.iconName === "ActivitySquare" && <ActivitySquare className="w-5 h-5 shrink-0 text-[#6b705c]" />}
              </div>
            </div>

            {/* Assessment Label Status Row */}
            <div className="mt-4 pt-3 border-t border-[#ede9e3] flex justify-between items-center text-xs">
              <span className="text-[#434343]/60 font-semibold">Status Assessment:</span>
              <div className="flex items-center gap-1.5">
                {metric.status === "optimal" && (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-emerald-700 text-[11px]">Optimal</span>
                  </>
                )}
                {metric.status === "warning" && (
                  <>
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span className="font-bold text-amber-700 text-[11px]">Needs Review</span>
                  </>
                )}
                {metric.status === "critical" && (
                  <>
                    <AlertTriangle className="w-4 h-4 text-[#cb997e] animate-pulse" />
                    <span className="font-bold text-[#cb997e] text-[11px]">Warning</span>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts & Action Terminal Panel */}
      <div className="bg-white rounded-[32px] border border-[#e5e5df] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12" id="vitals-interactive-container">
        {/* Left selector sidebar (3 cols) */}
        <div className="lg:col-span-3 border-r border-[#e5e5df] bg-[#ede9e3]/40 p-4 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-[#a98467] uppercase tracking-widest px-2 pt-1">Care Series Analytics</h3>
            <div className="space-y-1.5 animate-slideUp">
              <button
                onClick={() => setSelectedChart("cardio")}
                className={`w-full text-left p-3 rounded-xl flex items-center justify-between text-xs font-bold transition duration-200 ${
                  selectedChart === "cardio"
                    ? "bg-white text-[#6b705c] border-l-4 border-l-[#6b705c] shadow-xs"
                    : "text-[#434343]/80 hover:bg-[#ede9e3]/80"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-[#cb997e]" />
                  Cardiovascular Tech
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>

              <button
                onClick={() => setSelectedChart("glucose")}
                className={`w-full text-left p-3 rounded-xl flex items-center justify-between text-xs font-bold transition duration-200 ${
                  selectedChart === "glucose"
                    ? "bg-white text-[#6b705c] border-l-4 border-l-[#6b705c] shadow-xs"
                    : "text-[#434343]/80 hover:bg-[#ede9e3]/80"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#a98467]" />
                  Glucose Metabolic
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>

              <button
                onClick={() => setSelectedChart("lifestyle")}
                className={`w-full text-left p-3 rounded-xl flex items-center justify-between text-xs font-bold transition duration-200 ${
                  selectedChart === "lifestyle"
                    ? "bg-white text-[#6b705c] border-l-4 border-l-[#6b705c] shadow-xs"
                    : "text-[#434343]/80 hover:bg-[#ede9e3]/80"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Moon className="w-4 h-4 text-[#6b705c]" />
                  Sleep & Steps
                </span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>
            </div>
          </div>

          <button
            onClick={() => setShowLogModal(true)}
            className="w-full bg-[#6b705c] hover:bg-[#6b705c]/95 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition duration-200 shadow-xs cursor-pointer"
            id="vitals-add-log-btn"
          >
            <Plus className="w-4 h-4" />
            Append New Vitals Log
          </button>
        </div>

        {/* Right chart view screen (9 cols) */}
        <div className="lg:col-span-9 p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <span className="text-[10px] font-bold text-[#6b705c] bg-[#ede9e3] px-2.5 py-1 rounded-full uppercase tracking-wider">
                Historic Vitals Series
              </span>
              <h3 className="text-xl font-bold text-[#434343] mt-2 italic font-serif" style={{ fontFamily: "Georgia, serif" }}>
                {selectedChart === "cardio" && "Cardiology Analysis (Heart Rate & Blood Pressure)"}
                {selectedChart === "glucose" && "Glucose Metabolic Response"}
                {selectedChart === "lifestyle" && "Restorative Sleep & Step Count Activity"}
              </h3>
            </div>
          </div>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              {selectedChart === "cardio" ? (
                <LineChart data={logs}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0eb" />
                  <XAxis dataKey="date" stroke="#a98467" strokeWidth={1} fontSize={10} style={{ fontWeight: "600" }} />
                  <YAxis domain={[50, 150]} stroke="#a98467" strokeWidth={1} fontSize={10} />
                  <Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #e5e5df", fontFamily: "sans-serif", backgroundColor: "#f8f7f2" }} />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Line name="Systolic BP (mmHg)" type="monotone" dataKey="systolic" stroke="#cb997e" strokeWidth={2.5} activeDot={{ r: 6 }} />
                  <Line name="Diastolic BP (mmHg)" type="monotone" dataKey="diastolic" stroke="#ddbea9" strokeWidth={2} />
                  <Line name="Heart Rate (bpm)" type="monotone" dataKey="heartRate" stroke="#6b705c" strokeWidth={2.5} />
                </LineChart>
              ) : selectedChart === "glucose" ? (
                <LineChart data={logs}>
                  <defs>
                    <linearGradient id="colorGlucose" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a98467" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#a98467" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0eb" />
                  <XAxis dataKey="date" stroke="#a98467" strokeWidth={1} fontSize={10} style={{ fontWeight: "600" }} />
                  <YAxis domain={[60, 160]} stroke="#a98467" strokeWidth={1} fontSize={10} />
                  <Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #e5e5df", backgroundColor: "#f8f7f2" }} />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Line name="Fasting Glucose (mg/dL)" type="monotone" dataKey="bloodGlucose" stroke="#a98467" strokeWidth={3} activeDot={{ r: 7 }} />
                </LineChart>
              ) : (
                <BarChart data={logs}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0eb" />
                  <XAxis dataKey="date" stroke="#a98467" strokeWidth={1} fontSize={10} style={{ fontWeight: "600" }} />
                  <YAxis yAxisId="left" stroke="#ddbea9" strokeWidth={1} fontSize={10} />
                  <YAxis yAxisId="right" orientation="right" stroke="#6b705c" strokeWidth={1} fontSize={10} />
                  <Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #e5e5df", backgroundColor: "#f8f7f2" }} />
                  <Legend verticalAlign="top" height={36} />
                  <Bar yAxisId="left" name="Daily Steps" dataKey="steps" fill="#ddbea9" radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" name="Sleep (Hours)" type="monotone" dataKey="sleepHours" stroke="#6b705c" strokeWidth={2.5} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Log Entry Overlay Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#434343]/40 backdrop-blur-xs transition">
          <div className="bg-[#f8f7f2] rounded-[32px] max-w-md w-full border border-[#e5e5df] shadow-2xl p-6" id="add-log-modal">
            <h3 className="text-xl font-bold text-[#434343] italic font-serif" style={{ fontFamily: "Georgia, serif" }}>
              New Clinical Vital Reading
            </h3>
            <p className="text-xs text-[#a98467] font-semibold mt-1">
              Append your diagnostic details to construct continuous physiological logs.
            </p>

            <form onSubmit={handleAddLog} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-[#a98467] uppercase tracking-wider">Heart Rate (bpm)</label>
                  <input
                    type="number"
                    value={formHeartRate}
                    onChange={(e) => setFormHeartRate(e.target.value)}
                    className="mt-1 w-full bg-white border border-[#e5e5df] rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#6b705c]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#a98467] uppercase tracking-wider">Glucose (mg/dL)</label>
                  <input
                    type="number"
                    value={formGlucose}
                    onChange={(e) => setFormGlucose(e.target.value)}
                    className="mt-1 w-full bg-white border border-[#e5e5df] rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#6b705c]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-[#a98467] uppercase tracking-wider">Systolic BP (mmHg)</label>
                  <input
                    type="number"
                    value={formSystolic}
                    onChange={(e) => setFormSystolic(e.target.value)}
                    className="mt-1 w-full bg-white border border-[#e5e5df] rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#6b705c]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#a98467] uppercase tracking-wider">Diastolic BP (mmHg)</label>
                  <input
                    type="number"
                    value={formDiastolic}
                    onChange={(e) => setFormDiastolic(e.target.value)}
                    className="mt-1 w-full bg-white border border-[#e5e5df] rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#6b705c]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-[#a98467] uppercase tracking-wider font-sans">Sleep (Hours)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formSleep}
                    onChange={(e) => setFormSleep(e.target.value)}
                    className="mt-1 w-full bg-white border border-[#e5e5df] rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#6b705c]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#a98467] uppercase tracking-wider">Daily Steps</label>
                  <input
                    type="number"
                    value={formSteps}
                    onChange={(e) => setFormSteps(e.target.value)}
                    className="mt-1 w-full bg-white border border-[#e5e5df] rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#6b705c]"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-[#ede9e3]">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="flex-1 bg-white hover:bg-[#ede9e3]/60 text-[#434343] border border-[#e5e5df] py-2.5 rounded-xl text-xs font-bold transition duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#6b705c] hover:bg-[#6b705c]/90 text-white font-bold py-2.5 rounded-xl text-xs transition duration-150"
                >
                  Save Vitals
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
