import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { IceTimer } from "./IceTimer";
import { Slider } from "@/components/ui/slider";

interface FeedbackProps {
  onComplete: () => void;
}

export function Feedback({ onComplete }: FeedbackProps) {
  const [painScore, setPainScore] = useState(0);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.submitFeedback({
        date: new Date().toISOString().split('T')[0],
        pain_score: painScore,
        notes
      });
      onComplete();
    } catch (e) {
      console.error(e);
      alert("Failed to submit");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-slate-200 shadow-lg shadow-slate-200/50">
      <CardHeader>
        <CardTitle className="text-lg text-slate-800">训练后反馈</CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-slate-700">运动中最大痛感</label>
            <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{painScore} / 10</span>
          </div>
          <Slider 
            min={0} max={10} step={1}
            value={painScore} 
            onChange={(e) => setPainScore(Number(e.target.value))}
            className="accent-blue-600"
          />
          <div className="flex justify-between text-xs text-slate-400 px-1">
            <span>无痛</span>
            <span>剧痛</span>
          </div>
        </div>

        {painScore > 3 && (
          <div className="animate-in fade-in slide-in-from-top-2">
            <IceTimer />
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">
            备注 / 异常感记录
          </label>
          <textarea
            className="w-full p-3 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="例如：左膝外侧有弹响，下蹲时有挤压感..."
          />
        </div>

        <Button 
          className="w-full h-12 text-base bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/20" 
          onClick={handleSubmit} 
          disabled={loading}
        >
          {loading ? "提交中..." : "完成今日打卡"}
        </Button>
      </CardContent>
    </Card>
  );
}
