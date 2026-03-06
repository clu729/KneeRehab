import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Snowflake } from "lucide-react";

export function IceTimer() {
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggle = () => {
    setIsActive(!isActive);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl flex flex-col items-center">
      <div className="flex items-center gap-2 text-blue-700 font-medium mb-2">
        <Snowflake className="w-5 h-5" />
        <span>建议进行冰敷</span>
      </div>
      <div className="text-3xl font-mono font-bold text-blue-900 mb-3">
        {formatTime(timeLeft)}
      </div>
      <Button onClick={toggle} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
        {isActive ? "暂停计时" : "开始15分钟计时"}
      </Button>
    </div>
  );
}
