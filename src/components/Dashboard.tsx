import React, { useState, useEffect } from "react";
import { api, Task } from "@/lib/api";
import { PreCheck } from "./PreCheck";
import { TaskList } from "./TaskList";
import { Feedback } from "./Feedback";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Line, ComposedChart } from 'recharts';
import { AlertTriangle, CheckCircle2, Activity, Calendar, ChevronRight, Settings, Lock, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function Dashboard() {
  const [status, setStatus] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'loading' | 'precheck' | 'tasks' | 'feedback' | 'done'>('loading');
  
  // Password Change State
  const [showSettings, setShowSettings] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdError, setPwdError] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const s = await api.getStatus();
      const h = await api.getHistory();
      setStatus(s);
      setHistory(h);
      
      // Determine view
      if (!s.preCheck) {
        setView('precheck');
      } else if (!s.feedback) {
        setView('tasks');
      } else {
        setView('done');
        // Only confetti if just transitioned to done (simple check: if we were not in done before)
        // For now, just run it on load if done is true is fine, or we can refine logic.
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPwdError("新密码长度至少需要6位");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError("两次输入的密码不一致");
      return;
    }

    setPwdLoading(true);
    setPwdError("");
    try {
      await api.changePassword(oldPassword, newPassword);
      alert("密码修改成功");
      setShowSettings(false);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPwdError(err.message || "修改失败");
    } finally {
      setPwdLoading(false);
    }
  };

  const handleLogout = () => {
    window.location.reload();
  };

  if (loading && !status) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-pulse flex flex-col items-center">
        <div className="h-12 w-12 bg-slate-200 rounded-full mb-4"></div>
        <div className="h-4 w-32 bg-slate-200 rounded"></div>
      </div>
    </div>
  );

  // Check for warning (pain rising for 3 days)
  const checkWarning = () => {
    if (history.length < 3) return false;
    const last3 = history.slice(-3);
    const p1 = last3[0].pain_score || 0;
    const p2 = last3[1].pain_score || 0;
    const p3 = last3[2].pain_score || 0;
    return p1 < p2 && p2 < p3;
  };
  const showWarning = checkWarning();

  const today = new Date();
  const dateStr = today.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">KneeRehab</h1>
              <p className="text-xs text-slate-500 font-medium">{dateStr}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <Dialog open={showSettings} onOpenChange={setShowSettings}>
               <DialogTrigger asChild>
                 <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600">
                   <Settings className="w-5 h-5" />
                 </Button>
               </DialogTrigger>
               <DialogContent>
                 <DialogHeader>
                   <DialogTitle>账户设置</DialogTitle>
                 </DialogHeader>
                 <div className="space-y-6 py-2">
                   <div className="space-y-4">
                     <h4 className="text-sm font-medium text-slate-900 flex items-center gap-2">
                       <Lock className="w-4 h-4" /> 修改密码
                     </h4>
                     <form onSubmit={handleChangePassword} className="space-y-3">
                       <input
                         type="password"
                         placeholder="当前密码"
                         className="flex h-9 w-full rounded-md border border-slate-300 bg-transparent px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                         value={oldPassword}
                         onChange={(e) => setOldPassword(e.target.value)}
                       />
                       <input
                         type="password"
                         placeholder="新密码 (至少6位)"
                         className="flex h-9 w-full rounded-md border border-slate-300 bg-transparent px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                         value={newPassword}
                         onChange={(e) => setNewPassword(e.target.value)}
                       />
                       <input
                         type="password"
                         placeholder="确认新密码"
                         className="flex h-9 w-full rounded-md border border-slate-300 bg-transparent px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                         value={confirmPassword}
                         onChange={(e) => setConfirmPassword(e.target.value)}
                       />
                       {pwdError && <p className="text-xs text-red-500">{pwdError}</p>}
                       <Button type="submit" className="w-full bg-slate-900 text-white" disabled={pwdLoading}>
                         {pwdLoading ? "修改中..." : "确认修改"}
                       </Button>
                     </form>
                   </div>
                   
                   <div className="border-t pt-4">
                     <Button variant="destructive" className="w-full" onClick={handleLogout}>
                       <LogOut className="w-4 h-4 mr-2" /> 退出登录
                     </Button>
                   </div>
                 </div>
               </DialogContent>
             </Dialog>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-4 space-y-6">
        {showWarning && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
            <AlertTriangle className="text-amber-600 w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-amber-900 text-sm">黄色预警</h3>
              <p className="text-sm text-amber-700 mt-1">检测到疼痛连续3天上升，建议今日减少负重组数，优先进行松解。</p>
            </div>
          </div>
        )}

        {/* Workflow Steps */}
        <div className="transition-all duration-500 ease-in-out">
          {view === 'precheck' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold">1</span>
                <span className="text-sm font-medium text-slate-900">晨起状态评估</span>
                <ChevronRight className="w-4 h-4" />
              </div>
              <PreCheck onComplete={fetchData} />
            </div>
          )}

          {view === 'tasks' && status && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-slate-500">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold">2</span>
                  <span className="text-sm font-medium text-slate-900">今日训练处方</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
                <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded-md">
                  {status.tasks.filter((t: Task) => t.status).length} / {status.tasks.length}
                </span>
              </div>
              
              {/* Alignment Reference Card */}
              <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100 shadow-sm overflow-hidden relative">
                <div className="absolute top-0 right-0 w-16 h-16 bg-blue-100 rounded-bl-full opacity-50 -mr-8 -mt-8"></div>
                <CardContent className="p-4 flex items-center gap-4 relative z-10">
                  <div className="shrink-0 bg-white p-2 rounded-lg border border-blue-100 shadow-sm">
                    {/* Simple SVG for alignment visualization */}
                    <svg width="48" height="64" viewBox="0 0 60 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                      {/* Correct Alignment */}
                      <text x="15" y="6" fontSize="8" textAnchor="middle" fill="#16a34a" fontWeight="bold">✓</text>
                      <path d="M15 15 L15 40 L15 70" stroke="#16a34a" strokeWidth="3" strokeLinecap="round"/>
                      <circle cx="15" cy="15" r="3" fill="#16a34a"/>
                      <circle cx="15" cy="40" r="3" fill="#16a34a"/>
                      <circle cx="15" cy="70" r="3" fill="#16a34a"/>
                      
                      {/* Incorrect Alignment (Valgus) */}
                      <text x="45" y="6" fontSize="8" textAnchor="middle" fill="#dc2626" fontWeight="bold">×</text>
                      <path d="M45 15 L38 40 L45 70" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 2"/>
                      <circle cx="45" cy="15" r="3" fill="#dc2626"/>
                      <circle cx="38" cy="40" r="3" fill="#dc2626"/>
                      <circle cx="45" cy="70" r="3" fill="#dc2626"/>
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Activity className="w-4 h-4 text-blue-600" />
                      力线专注 (Alignment)
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      动作全程保持 <span className="font-bold text-blue-700">髋-膝-脚趾</span> 三点一线。<br/>
                      <span className="text-slate-500">避免膝盖内扣，感受臀部发力。</span>
                    </p>
                  </div>
                </CardContent>
              </Card>

              <TaskList tasks={status.tasks} onRefresh={fetchData} />
              
              <div className="pt-4">
                 <Button 
                  className="w-full h-12 text-base shadow-lg shadow-blue-600/20 bg-blue-600 hover:bg-blue-700" 
                  onClick={() => setView('feedback')}
                 >
                   完成训练，进入反馈
                 </Button>
              </div>
            </div>
          )}

          {view === 'feedback' && (
             <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
               <div className="flex items-center gap-2 text-slate-500 mb-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold">3</span>
                <span className="text-sm font-medium text-slate-900">训练后反馈</span>
                <ChevronRight className="w-4 h-4" />
              </div>
               <Feedback onComplete={fetchData} />
             </div>
          )}

          {view === 'done' && (
            <div className="animate-in zoom-in-95 duration-500">
              <Card className="bg-white border-slate-100 shadow-xl shadow-slate-200/50 text-center py-12">
                <CardContent>
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
                    <CheckCircle2 className="w-10 h-10 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">今日打卡完成！</h2>
                  <p className="text-slate-500 mt-2 max-w-xs mx-auto">坚持就是胜利。好好休息，明天继续加油。</p>
                  <Button variant="outline" onClick={() => setView('tasks')} className="mt-8">
                    查看今日记录
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Progress Chart - Always visible but pushed down */}
        <div className="pt-8 border-t border-slate-200 mt-8">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">康复趋势 (医疗洞察)</h3>
          </div>
          <Card className="border-slate-200 shadow-sm">
            <CardContent className="p-4">
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={history}>
                    <XAxis 
                      dataKey="date" 
                      tick={{fontSize: 10, fill: '#94a3b8'}} 
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => value.slice(5)} // Show MM-DD
                    />
                    <YAxis yAxisId="left" orientation="left" domain={[0, 100]} hide />
                    <YAxis yAxisId="right" orientation="right" domain={[0, 10]} hide />
                    <Tooltip 
                      contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                      labelStyle={{color: '#64748b', marginBottom: '4px'}}
                    />
                    <Bar yAxisId="left" dataKey="completion_rate" name="完成度%" fill="#cbd5e1" barSize={12} radius={[4, 4, 4, 4]} />
                    <Line yAxisId="right" type="monotone" dataKey="pain_score" name="疼痛评分" stroke="#f59e0b" strokeWidth={3} dot={{r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#fff'}} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-6 text-xs font-medium text-slate-500 mt-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm bg-slate-300"></span>
                  <span>训练完成度</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-500 border-2 border-white shadow-sm"></span>
                  <span>疼痛评分</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
