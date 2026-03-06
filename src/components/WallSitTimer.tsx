import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Play, RotateCcw } from "lucide-react";

export function WallSitTimer() {
  const [timeLeft, setTimeLeft] = useState(45);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      if (navigator.vibrate) navigator.vibrate(200);
      const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
      audio.play().catch(e => console.log("Audio play failed", e));
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const toggle = () => {
    setIsActive(!isActive);
  };

  const reset = () => {
    setIsActive(false);
    setTimeLeft(45);
  };

  return (
    <div className="flex items-center gap-4 mt-2">
      <div className="text-2xl font-mono font-bold w-16 text-center">
        {timeLeft}s
      </div>
      <Button size="sm" onClick={toggle} variant={isActive ? "secondary" : "default"}>
        {isActive ? "暂停" : <Play className="w-4 h-4 mr-1" />}
        {isActive ? "暂停" : "开始"}
      </Button>
      <Button size="sm" variant="outline" onClick={reset}>
        <RotateCcw className="w-4 h-4" />
      </Button>
    </div>
  );
}
