import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  CheckCircle, 
  HelpCircle, 
  User, 
  Users, 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Filter, 
  ArrowRight,
  ChevronRight,
  Bell,
  LayoutDashboard,
  BookOpen,
  Calendar,
  Settings,
  MoreVertical,
  X,
  FileText
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

const mockPerformanceData = [
  { name: 'Week 1', avg: 65, attendance: 70 },
  { name: 'Week 2', avg: 68, attendance: 75 },
  { name: 'Week 3', avg: 62, attendance: 68 },
  { name: 'Week 4', avg: 72, attendance: 82 },
  { name: 'Week 5', avg: 75, attendance: 85 },
  { name: 'Week 6', avg: 80, attendance: 90 },
];

const TeacherDashboard = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState(null);
  const [activeTab, setActiveTab] = useState('Overview');
  const [generatingReport, setGeneratingReport] = useState(false);
  const [interventionNotes, setInterventionNotes] = useState("");
  const [filterRiskOnly, setFilterRiskOnly] = useState(false);

  const API_BASE = "http://localhost:8000/api/v1";

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/predict/all`);
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
      } else {
        // Fallback to mock data if backend not ready
        setStudents([
          { id: 1, name: "Aria Montgomery", avg_grade: 85, attendance: 92, risk: 0.12, last_active: "2024-03-18", top_features: [{feature: "avg_grade", impact: 0.45}] },
          { id: 2, name: "Ezra Fitz", avg_grade: 61, attendance: 70, risk: 0.82, last_active: "2024-03-17", top_features: [{feature: "submission_lag", impact: 0.55}] },
          { id: 3, name: "Hanna Marin", avg_grade: 71, attendance: 81, risk: 0.41, last_active: "2024-03-16", top_features: [{feature: "attendance", impact: 0.40}] },
        ]);
      }
    } catch (err) {
      console.error("API Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleInterventionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStrategy) return;

    try {
      const res = await fetch(`${API_BASE}/intervention`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: selectedStudent.id,
          type: selectedStrategy,
          notes: interventionNotes
        })
      });

      if (res.ok) {
        alert(`Successfully logged ${selectedStrategy} for ${selectedStudent.name}`);
        setIsModalOpen(false);
        setInterventionNotes("");
        setSelectedStrategy(null);
      } else {
        alert("Failed to save intervention.");
      }
    } catch (err) {
      alert("Backend unreachable.");
    }
  };

  const handleGenerateReport = () => {
    setGeneratingReport(true);
    setTimeout(() => {
      setGeneratingReport(false);
      alert("Project report generated for current class session.");
    }, 2000);
  };

  const getRiskStatus = (risk) => {
    if (risk > 0.7) return { label: 'High Risk', color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100', dot: 'bg-rose-500' };
    if (risk >= 0.4) return { label: 'Medium Risk', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100', dot: 'bg-amber-500' };
    return { label: 'Stable', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100', dot: 'bg-emerald-500' };
  };

  const filteredStudents = students
    .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .filter(s => filterRiskOnly ? s.risk > 0.7 : true);

  const StatCard = ({ title, value, change, icon: Icon, trend, isLoading }) => {
    return (
      <div className={`bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all group overflow-hidden relative ${isLoading ? 'animate-pulse' : ''}`}>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-slate-500">{title}</p>
            {isLoading ? (
              <div className="h-8 w-20 bg-slate-100 rounded mt-2"></div>
            ) : (
              <h3 className="text-3xl font-bold text-slate-900 mt-2">{value}</h3>
            )}
            <div className="flex items-center mt-2 gap-1">
              {trend === 'up' ? <TrendingUp className="w-4 h-4 text-emerald-500" /> : <TrendingDown className="w-4 h-4 text-rose-500" />}
              <span className={`text-xs font-semibold ${trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>{change}</span>
              <span className="text-xs text-slate-400">vs yesterday</span>
            </div>
          </div>
          <div className="p-3 bg-indigo-50 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <Icon className="w-6 h-6 text-indigo-600 group-hover:text-white" />
          </div>
        </div>
      </div>
    );
  };

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
          <LayoutDashboard className="w-6 h-6" />
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-900 font-heading">SmartEdu</span>
      </div>

      <nav className="space-y-2 flex-1">
        {[
          { label: 'Overview', icon: LayoutDashboard },
          { label: 'Students', icon: Users },
          { label: 'Curriculum', icon: BookOpen },
          { label: 'Schedule', icon: Calendar },
          { label: 'Settings', icon: Settings },
        ].map((item) => (
          <button 
            key={item.label}
            onClick={() => { setActiveTab(item.label); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
              activeTab === item.label 
                ? 'bg-indigo-50 text-indigo-700' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
            <User className="w-5 h-5 text-slate-500" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Dr. Sarah Mills</p>
            <p className="text-xs text-slate-500">Class Instructor</p>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      <aside className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col hidden lg:flex h-screen sticky top-0">
        <SidebarContent />
      </aside>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)}></div>
          <aside className="fixed inset-y-0 left-0 w-64 bg-white p-6 flex flex-col shadow-2xl animate-in slide-in-from-left duration-300">
            <button onClick={() => setIsSidebarOpen(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50">
              <X className="w-6 h-6" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      <main className="flex-1 overflow-y-auto">
        <div className="p-6 md:p-8 lg:p-12 max-w-7xl mx-auto">
          <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
            <div className="flex items-center gap-4">
              <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 shadow-sm">
                <MoreVertical className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight font-heading">Decision Dashboard</h1>
                <p className="text-slate-500 mt-1 text-sm md:text-base">Real-time risk monitoring & intervention planning</p>
              </div>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button 
                onClick={handleGenerateReport}
                disabled={generatingReport}
                className={`flex-1 md:flex-none h-11 px-6 rounded-xl text-sm font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${generatingReport ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100 hover:-translate-y-0.5'}`}
              >
                {generatingReport ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : <FileText className="w-4 h-4" />}
                {generatingReport ? "Syncing..." : "Generate Report"}
              </button>
            </div>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <StatCard title="Monitored Students" value={students.length} change="+4" icon={Users} trend="up" isLoading={loading} />
            <StatCard title="Avg Attendance" value="89.2%" change="+1.2%" icon={Calendar} trend="up" isLoading={loading} />
            <StatCard title="Risk Alerts" value={students.filter(s => s.risk > 0.7).length} change="-2" icon={AlertCircle} trend="down" isLoading={loading} />
            <StatCard title="Class Proficiency" value="74.5%" change="+3.2%" icon={TrendingUp} trend="up" isLoading={loading} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
            <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-900 font-heading">Performance Trend</h2>
                <div className="flex gap-2">
                  <div className="flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-bold text-xs">
                    <div className="w-2 h-2 rounded-full bg-indigo-600"></div> Grade
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 text-slate-400 rounded-lg font-bold text-xs line-through">
                    Avg Group
                  </div>
                </div>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mockPerformanceData}>
                    <defs>
                      <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -1px rgba(0,0,0,0.1)'}} />
                    <Area type="monotone" dataKey="avg" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorAvg)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col">
              <h2 className="text-xl font-bold text-slate-900 mb-6 font-heading">High Priority</h2>
              <div className="space-y-4 flex-1">
                {students.filter(s => s.risk > 0.7).slice(0, 4).map(student => (
                  <div 
                    key={student.id} 
                    onClick={() => { setSelectedStudent(student); setIsModalOpen(true); }}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center hover:border-rose-300 hover:bg-rose-50 transition-all cursor-pointer group"
                  >
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{student.name}</p>
                      <p className="text-xs text-rose-500 font-medium">Risk: {(student.risk * 100).toFixed(0)}%</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-rose-500" />
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setFilterRiskOnly(!filterRiskOnly)}
                className={`w-full mt-6 py-3 text-sm font-bold rounded-xl transition-all ${filterRiskOnly ? 'bg-indigo-600 text-white' : 'text-indigo-600 border border-indigo-100 hover:bg-indigo-50'}`}
              >
                {filterRiskOnly ? "Show All Students" : "Focus on Alerts"}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-12">
            <div className="p-8 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-50">
              <h2 className="text-2xl font-bold text-slate-900 font-heading">Student Monitoring</h2>
              <div className="flex items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search name..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
                <button 
                  onClick={() => setFilterRiskOnly(!filterRiskOnly)}
                  className={`p-2.5 rounded-xl border transition-all ${filterRiskOnly ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'}`}
                >
                  <Filter className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                    <th className="px-8 py-5">Profile</th>
                    <th className="px-8 py-5">AI Probability</th>
                    <th className="px-8 py-5 text-center">Avg Grade</th>
                    <th className="px-8 py-5 text-center">Attendance</th>
                    <th className="px-8 py-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((student) => {
                    const status = getRiskStatus(student.risk);
                    return (
                      <tr 
                        key={student.id} 
                        onClick={() => { setSelectedStudent(student); setIsModalOpen(true); }}
                        className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                      >
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-indigo-600 ${status.bg}`}>
                              {student.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{student.name}</p>
                              <p className="text-xs text-slate-400">Last: {student.last_active}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold ${status.bg} ${status.color} ${status.border}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`}></span>
                            {status.label}
                          </div>
                        </td>
                        <td className="px-8 py-6 text-center font-bold text-slate-700">{student.avg_grade}%</td>
                        <td className="px-8 py-6 text-center font-bold text-slate-700">{student.attendance}%</td>
                        <td className="px-8 py-6 text-right">
                          <ChevronRight className="w-5 h-5 text-slate-200 group-hover:text-indigo-600 ml-auto" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {isModalOpen && selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[60] p-6 animate-in fade-in duration-300">
          <div className="fixed inset-0" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white rounded-[2rem] shadow-2xl max-w-2xl w-full flex flex-col md:flex-row overflow-hidden relative z-10 animate-in zoom-in-95 duration-300">
            <div className="w-full md:w-64 bg-slate-50 p-8 border-r border-slate-100">
              <div className="w-20 h-20 rounded-2xl bg-indigo-600 flex items-center justify-center text-3xl font-bold text-white mb-6 shadow-lg shadow-indigo-100">
                {selectedStudent.name.charAt(0)}
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-1">{selectedStudent.name}</h2>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-8">System Analysis</p>
              
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Risk Score</p>
                  <p className="text-2xl font-black text-slate-900">{(selectedStudent.risk * 100).toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Key Drivers</p>
                  {selectedStudent.top_features?.map(f => (
                    <div key={f.feature} className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-500">{f.feature}</span>
                      <span className="font-bold text-rose-500">+{f.impact}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex-1 p-10 relative bg-white">
              <button onClick={() => setIsModalOpen(false)} className="absolute top-8 right-8 text-slate-300 hover:text-slate-600 transition-colors">
                <X className="w-7 h-7" />
              </button>
              <h3 className="text-2xl font-bold text-slate-900 mb-2 font-heading">Protocol Execution</h3>
              <p className="text-slate-500 text-sm mb-10">Select an intervention strategy to update the student's success profile.</p>

              <form onSubmit={handleInterventionSubmit} className="space-y-8">
                <div className="grid grid-cols-2 gap-3">
                  {['Mentoring', 'Resources', 'Tutoring', 'Admin Alert'].map(type => (
                    <button 
                      key={type}
                      type="button"
                      onClick={() => setSelectedStrategy(type)}
                      className={`p-4 text-xs font-bold border rounded-2xl transition-all ${selectedStrategy === type ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100 translate-y-[-2px]' : 'border-slate-100 text-slate-600 hover:border-indigo-200'}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                <div>
                  <textarea 
                    rows="4" 
                    value={interventionNotes}
                    onChange={(e) => setInterventionNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    placeholder="Enter observation notes..."
                  ></textarea>
                </div>
                <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-bold shadow-2xl shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-[0.98]">
                  Save Intervention
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
