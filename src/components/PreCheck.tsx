import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { Slider } from "@/components/ui/slider";

interface PreCheckProps {
  onComplete: () => void;
}

export function PreCheck({ onComplete }: PreCheckProps) {
  const [stiffness, setStiffness] = useState(0);
  const [lastNightPain, setLastNightPain] = useState(0);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleSymptom = (sym: string) => {
    setSymptoms(prev => 
      prev.includes(sym) ? prev.filter(s => s !== sym) : [...prev, sym]
    );
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.submitPreCheck({
        date: new Date().toISOString().split('T')[0],
        stiffness_score: stiffness,
        last_night_pain: lastNightPain,
        symptoms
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
        <CardTitle className="text-lg text-slate-800">晨起状态采集</CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-slate-700">晨起僵硬感</label>
            <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{stiffness} / 10</span>
          </div>
          <Slider 
            min={0} max={10} step={1}
            value={stiffness} 
            onChange={(e) => setStiffness(Number(e.target.value))}
            className="accent-blue-600"
          />
          <div className="flex justify-between text-xs text-slate-400 px-1">
            <span>无僵硬</span>
            <span>非常僵硬</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-slate-700">昨晚疼痛评分</label>
            <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{lastNightPain} / 10</span>
          </div>
          <Slider 
            min={0} max={10} step={1}
            value={lastNightPain} 
            onChange={(e) => setLastNightPain(Number(e.target.value))}
            className="accent-blue-600"
          />
          <div className="flex justify-between text-xs text-slate-400 px-1">
            <span>无痛</span>
            <span>剧痛</span>
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-700">
            膝盖局部症状 (多选)
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'normal', label: '正常' },
              { id: 'redness', label: '发红' },
              { id: 'swelling', label: '肿胀' },
              { id: 'heat', label: '发热' }
            ].map((item) => (
              <Button
                key={item.id}
                type="button"
                variant={symptoms.includes(item.id) ? "default" : "outline"}
                onClick={() => toggleSymptom(item.id)}
                className={cn(
                  "w-full justify-start h-10",
                  symptoms.includes(item.id) 
                    ? "bg-blue-600 hover:bg-blue-700 text-white border-transparent" 
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                )}
              >
                <div className={cn(
                  "w-4 h-4 rounded-full border mr-2 flex items-center justify-center",
                  symptoms.includes(item.id) ? "border-white" : "border-slate-300"
                )}>
                  {symptoms.includes(item.id) && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
                {item.label}
              </Button>
            ))}
          </div>
        </div>

        <Button 
          className="w-full h-12 text-base bg-slate-900 hover:bg-slate-800 text-white shadow-lg shadow-slate-900/20" 
          onClick={handleSubmit} 
          disabled={loading}
        >
          {loading ? "生成中..." : "生成今日处方"}
        </Button>
      </CardContent>
    </Card>
  );
}

// Helper for classnames
import { cn } from "@/lib/utils";
