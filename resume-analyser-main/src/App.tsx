import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Upload, 
  FileText, 
  BrainCircuit,
  ArrowRight,
  TrendingUp,
  Search,
  CheckCircle2,
  AlertCircle,
  LayoutDashboard,
  Shield,
  GraduationCap,
  Briefcase
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Toaster, toast } from "sonner";
import { analyzeResumeMultimodal, ResumeData, MatchResult } from "./lib/agents";
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from "recharts";

export default function App() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jd, setJd] = useState("");
  const [analysisResult, setAnalysisResult] = useState<MatchResult | null>(null);
  const [extractedData, setExtractedData] = useState<ResumeData | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0]);
      toast.success("Resume uploaded successfully!");
    }
  };

  const runAnalysis = async () => {
    if (!resumeFile || !jd) {
      toast.error("Please upload a resume and provide a job description.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisStatus("Initializing agents...");
    try {
      const reader = new FileReader();
      reader.readAsDataURL(resumeFile);
      reader.onload = async () => {
        try {
          const base64 = (reader.result as string).split(",")[1];
          const mimeType = resumeFile.type;

          setAnalysisStatus("Agents 1-4: Reading resume & performing deep multimodal analysis...");
          toast.info("Agents 1-4: Performing deep multimodal analysis...");
          const { data, result } = await analyzeResumeMultimodal(base64, mimeType, jd);
          
          setAnalysisStatus("Finalizing report...");
          setExtractedData(data);
          setAnalysisResult(result);

          toast.success("Analysis complete!");

          setIsAnalyzing(false);
          setAnalysisStatus("");
        } catch (innerError) {
          console.error(innerError);
          toast.error("Analysis failed during AI processing.");
          setIsAnalyzing(false);
          setAnalysisStatus("");
        }
      };
      reader.onerror = () => {
        toast.error("Failed to read file.");
        setIsAnalyzing(false);
        setAnalysisStatus("");
      };
    } catch (error) {
      console.error(error);
      toast.error("Analysis failed. Please try again.");
      setIsAnalyzing(false);
      setAnalysisStatus("");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <BrainCircuit className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-indigo-900">ResumeAnalyser</h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          {/* Input Section */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="border-none shadow-sm overflow-hidden">
              <div className="h-2 bg-indigo-600" />
              <CardHeader>
                <CardTitle className="text-lg">Resume Upload</CardTitle>
                <CardDescription>Upload your resume (PDF/Image) for multimodal parsing.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div 
                  className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-indigo-400 transition-colors cursor-pointer group"
                  onClick={() => document.getElementById('resume-upload')?.click()}
                >
                  <input 
                    type="file" 
                    id="resume-upload" 
                    className="hidden" 
                    onChange={handleFileUpload}
                    accept=".pdf,image/*"
                  />
                  <div className="bg-indigo-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="text-indigo-600 w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-slate-600">
                    {resumeFile ? resumeFile.name : "Click to upload or drag and drop"}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">PDF, PNG, JPG up to 10MB</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Job Description</label>
                  <textarea 
                    className="w-full min-h-[200px] p-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition-all"
                    placeholder="Paste the target job description here..."
                    value={jd}
                    onChange={(e) => setJd(e.target.value)}
                  />
                </div>

                <Button 
                  className="w-full bg-indigo-600 hover:bg-indigo-700 h-11"
                  onClick={runAnalysis}
                  disabled={isAnalyzing}
                >
                  {isAnalyzing ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Analyzing...
                    </div>
                  ) : (
                    "Analyze Semantic Match"
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-8 space-y-6">
            {(() => {
              if (isAnalyzing) {
                return (
                  <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-indigo-100 rounded-2xl bg-indigo-50/30 min-h-[400px]">
                    <div className="relative mb-8">
                      <div className="w-20 h-20 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
                      <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-600 animate-pulse" />
                    </div>
                    <h3 className="text-xl font-bold text-indigo-900">Analysis in Progress</h3>
                    <p className="text-indigo-600 font-medium mt-2 animate-pulse">{analysisStatus}</p>
                    <div className="max-w-xs w-full mt-6 space-y-2">
                      <div className="h-1.5 w-full bg-indigo-100 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-indigo-600"
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 15, ease: "linear" }}
                        />
                      </div>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest">Multi-Agent Orchestration Active</p>
                    </div>
                  </div>
                );
              } else if (analysisResult) {
                return (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    {/* Score Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="md:col-span-2 border-none shadow-sm">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wider">Match Score</CardTitle>
                        </CardHeader>
                        <CardContent className="flex items-center gap-6">
                          <div className="relative w-24 h-24 flex items-center justify-center">
                            <svg className="w-full h-full transform -rotate-90">
                              <circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="none"
                                stroke="#E2E8F0"
                                strokeWidth="8"
                              />
                              <circle
                                cx="48"
                                cy="48"
                                r="40"
                                fill="none"
                                stroke="#4F46E5"
                                strokeWidth="8"
                                strokeDasharray={2 * Math.PI * 40}
                                strokeDashoffset={2 * Math.PI * 40 * (1 - analysisResult.score / 100)}
                                strokeLinecap="round"
                                className="transition-all duration-1000 ease-out"
                              />
                            </svg>
                            <span className="absolute text-2xl font-bold text-indigo-600">{analysisResult.score}%</span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-slate-600 leading-relaxed">
                              {analysisResult.semanticAnalysis}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="border-none shadow-sm bg-indigo-900 text-white">
                        <CardHeader>
                          <CardTitle className="text-sm font-medium opacity-80 uppercase tracking-wider">AI Analysis</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-2 mb-2">
                            <BrainCircuit className="w-5 h-5 text-indigo-300" />
                            <span className="text-2xl font-bold">Complete</span>
                          </div>
                          <p className="text-xs opacity-70">
                            Multi-agent AI analysis with semantic matching and competency evaluation.
                          </p>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Skill Gap & Keywords */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <Card className="border-none shadow-sm h-full">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-indigo-600" />
                            Competency Gap Analysis
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={analysisResult.skillGap}>
                              <PolarGrid stroke="#e2e8f0" />
                              <PolarAngleAxis dataKey="category" tick={{ fill: '#64748b', fontSize: 10 }} />
                              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                              <Radar
                                name="Candidate"
                                dataKey="candidateScore"
                                stroke="#4f46e5"
                                fill="#4f46e5"
                                fillOpacity={0.5}
                              />
                              <Radar
                                name="Requirement"
                                dataKey="requiredScore"
                                stroke="#94a3b8"
                                fill="#94a3b8"
                                fillOpacity={0.2}
                              />
                              <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>

                      <Card className="border-none shadow-sm h-full">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Search className="w-5 h-5 text-indigo-600" />
                            Keyword Intelligence
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Found in Resume</h4>
                            <div className="flex flex-wrap gap-2">
                              {analysisResult.keywords?.found?.map((kw, i) => (
                                <Badge key={i} variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100">
                                  {kw}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <Separator className="bg-slate-100" />
                          <div>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Missing / Expected</h4>
                            <div className="flex flex-wrap gap-2">
                              {analysisResult.keywords?.missing?.map((kw, i) => (
                                <Badge key={i} variant="secondary" className="bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100">
                                  {kw}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* SWOT Analysis */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card className="border-none shadow-sm">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-emerald-600">
                            <CheckCircle2 className="w-5 h-5" /> Strengths
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {analysisResult.swot?.strengths?.map((s, i) => (
                              <li key={i} className="text-sm text-slate-600 flex gap-2">
                                <span className="text-emerald-500">•</span> {s}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>

                      <Card className="border-none shadow-sm">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-amber-600">
                            <AlertCircle className="w-5 h-5" /> Weaknesses
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {analysisResult.swot?.weaknesses?.map((w, i) => (
                              <li key={i} className="text-sm text-slate-600 flex gap-2">
                                <span className="text-amber-500">•</span> {w}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>

                      <Card className="border-none shadow-sm">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-indigo-600">
                            <LayoutDashboard className="w-5 h-5" /> Opportunities
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {analysisResult.swot?.opportunities?.map((o, i) => (
                              <li key={i} className="text-sm text-slate-600 flex gap-2">
                                <span className="text-indigo-500">•</span> {o}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>

                      <Card className="border-none shadow-sm">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-rose-600">
                            <Shield className="w-5 h-5" /> Threats
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {analysisResult.swot?.threats?.map((t, i) => (
                              <li key={i} className="text-sm text-slate-600 flex gap-2">
                                <span className="text-rose-500">•</span> {t}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Recommendations */}
                    <Card className="border-none shadow-sm bg-slate-50 border-l-4 border-l-indigo-600">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <GraduationCap className="w-6 h-6 text-indigo-600" />
                          Upskilling & Strategy
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-8">
                        {analysisResult.proTips && analysisResult.proTips.length > 0 && (
                          <div className="space-y-4">
                            <p className="text-sm text-slate-600 font-medium flex items-center gap-2">
                              <BrainCircuit className="w-4 h-4 text-indigo-600" />
                              Actionable Pro Tips:
                            </p>
                            <div className="grid grid-cols-1 gap-2">
                              {analysisResult.proTips.map((tip, i) => (
                                <div key={i} className="flex items-start gap-3 bg-indigo-50/50 p-3 rounded-lg text-sm text-indigo-900 border border-indigo-100">
                                  <div className="bg-indigo-600 text-white w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">{i+1}</div>
                                  {tip}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {analysisResult.recommendations?.courses && analysisResult.recommendations.courses.length > 0 && (
                          <div className="space-y-4">
                            <p className="text-sm text-slate-600 font-medium flex items-center gap-2">
                              <AlertCircle className="w-4 h-4 text-amber-500" />
                              To bridge the gap in missing keywords, we recommend these specific courses:
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {analysisResult.recommendations.courses.map((c, i) => (
                                <div key={i} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                  <div className="bg-indigo-50 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
                                    <Briefcase className="text-indigo-600 w-5 h-5" />
                                  </div>
                                  <h4 className="font-bold text-sm text-slate-800 mb-1">{c}</h4>
                                  <p className="text-xs text-slate-500">Recommended for your skill gap</p>
                                  <Button variant="link" className="p-0 h-auto text-indigo-600 text-xs mt-2">View Course <ArrowRight className="w-3 h-3 ml-1" /></Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {analysisResult.score >= 70 && analysisResult.recommendations?.interviewQuestions && (
                          <div className="space-y-4">
                            <Separator className="bg-slate-200" />
                            <p className="text-sm text-slate-600 font-medium">Interview Preparation Strategy:</p>
                            <div className="grid grid-cols-1 gap-3">
                              {analysisResult.recommendations.interviewQuestions.map((q, i) => (
                                <div key={i} className="bg-white p-3 rounded-lg border border-slate-200 text-sm text-slate-700 shadow-sm flex gap-3">
                                  <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 font-bold">{i+1}</span>
                                  {q}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Alternative Roles */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold text-slate-800">Role Explorer</h3>
                      <div className="flex flex-wrap gap-3">
                        {analysisResult.alternativeRoles?.map((role, i) => (
                          <Badge key={i} variant="secondary" className="px-4 py-2 text-sm bg-white border-slate-200 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-default">
                            {role}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                );
              } else {
                return (
                  <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-200 rounded-2xl bg-white/50">
                    <div className="bg-slate-100 p-4 rounded-full mb-4">
                      <BrainCircuit className="w-12 h-12 text-slate-300" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-400">No Analysis Yet</h3>
                    <p className="text-slate-400 max-w-md mt-2">Upload your resume and provide a job description to see the semantic match analysis and SWOT report.</p>
                  </div>
                );
              }
            })()}
          </div>
        </motion.div>
      </main>
    </div>
  );
}

