import { useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { api } from "@/lib/api";
import { Activity, Lock, AlertCircle } from "lucide-react";

interface LoginProps {
  onLogin: () => void;
}

export function Login({ onLogin }: LoginProps) {
  const [step, setStep] = useState<'login' | 'change_password'>('login');
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await api.login(password);
      if (res.forceChangePassword) {
        setStep('change_password');
        // Do not clear password here, as we need old password for changePassword
      } else {
        onLogin();
      }
    } catch (err: any) {
      setError(err.message || "密码错误");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError("新密码长度至少需要6位");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("两次输入的密码不一致");
      return;
    }

    setLoading(true);
    setError("");
    try {
      // Use the 'password' state (which is the old password 'admin')
      await api.changePassword(password, newPassword);
      // alert("密码修改成功，请使用新密码登录");
      
      // Reset state to login
      setStep('login');
      setPassword(""); // Clear old password
      setNewPassword("");
      setConfirmPassword("");
      setSuccessMsg("密码修改成功，请使用新密码登录");
    } catch (err: any) {
      setError(err.message || "修改失败");
    } finally {
      setLoading(false);
    }
  };

  if (step === 'change_password') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md border-amber-200 shadow-xl shadow-amber-100 animate-in zoom-in-95 duration-300">
          <CardHeader className="space-y-1">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-amber-100 rounded-full ring-4 ring-amber-50">
                <Lock className="w-8 h-8 text-amber-600" />
              </div>
            </div>
            <CardTitle className="text-xl text-center text-amber-900">安全提示</CardTitle>
            <CardDescription className="text-center text-amber-700 font-medium">
              为了您的账户安全，首次登录必须修改默认密码。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">新密码</label>
                <input
                  type="password"
                  placeholder="至少6位字符"
                  className="flex h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">确认新密码</label>
                <input
                  type="password"
                  placeholder="再次输入新密码"
                  className="flex h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm flex items-start gap-2 animate-in fade-in slide-in-from-top-1">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              
              <Button 
                type="submit" 
                className="w-full bg-amber-600 hover:bg-amber-700 text-white h-11 text-base font-medium shadow-md shadow-amber-600/20" 
                disabled={loading}
              >
                {loading ? "提交中..." : "确认修改并登录"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 text-white shadow-lg mb-4">
            <Activity className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">KneeRehab v2.0</h1>
          <p className="text-slate-500">专业的膝关节康复伴侣</p>
        </div>

        <Card className="border-slate-200 shadow-xl shadow-slate-200/50">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">欢迎回来</CardTitle>
            <CardDescription>请输入访问密码以继续</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <input
                  type="password"
                  placeholder="输入密码"
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {successMsg && (
                <div className="p-3 rounded-md bg-green-50 text-green-600 text-sm font-medium animate-in fade-in slide-in-from-top-1">
                  {successMsg}
                </div>
              )}
              {error && (
                <div className="p-3 rounded-md bg-red-50 text-red-600 text-sm font-medium animate-in fade-in slide-in-from-top-1">
                  {error}
                </div>
              )}
              <Button 
                type="submit" 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11 text-base shadow-md shadow-blue-600/20 transition-all hover:shadow-lg hover:shadow-blue-600/30" 
                disabled={loading}
              >
                {loading ? "验证中..." : "进入系统"}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <p className="text-center text-xs text-slate-400">
          仅限授权用户使用 · 默认密码: 123456
        </p>
      </div>
    </div>
  );
}
