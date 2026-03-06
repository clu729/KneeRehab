import { useState } from "react";
import { Task, api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Circle, Info, ChevronRight } from "lucide-react";
import { WallSitTimer } from "./WallSitTimer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface TaskListProps {
  tasks: Task[];
  onRefresh: () => void;
}

export function TaskList({ tasks, onRefresh }: TaskListProps) {
  const [loading, setLoading] = useState<number | null>(null);

  const toggleTask = async (task: Task) => {
    setLoading(task.id);
    try {
      await api.toggleTask(task.id, !task.status);
      onRefresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(null);
    }
  };

  const getModuleLabel = (module: string) => {
    switch(module) {
      case 'release': return { text: '松解', color: 'bg-indigo-100 text-indigo-700' };
      case 'activation': return { text: '激活', color: 'bg-emerald-100 text-emerald-700' };
      case 'strength': return { text: '强化', color: 'bg-blue-100 text-blue-700' };
      default: return { text: module, color: 'bg-gray-100 text-gray-700' };
    }
  };

  return (
    <div className="space-y-4">
      {/* Alignment Reference Image */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100 overflow-hidden">
        <CardContent className="p-0 flex">
          <div className="w-24 bg-blue-200 flex items-center justify-center shrink-0">
             {/* Placeholder for actual image */}
             <div className="text-center p-2">
                <div className="w-8 h-16 border-l-2 border-b-2 border-blue-600 mx-auto mb-1 opacity-50"></div>
                <span className="text-[10px] font-bold text-blue-800 uppercase">力线参考</span>
             </div>
          </div>
          <div className="p-4">
            <h4 className="font-bold text-blue-900 text-sm">保持正确力线</h4>
            <p className="text-xs text-blue-700 mt-1 leading-relaxed">
              所有动作中，请确保髌骨（膝盖骨）正对第二脚趾，避免膝盖内扣。
            </p>
          </div>
        </CardContent>
      </Card>

      {tasks.map((task) => {
        const mod = getModuleLabel(task.module);
        return (
          <Card 
            key={task.id} 
            className={cn(
              "transition-all duration-200 border-l-4",
              task.status 
                ? "opacity-60 bg-slate-50 border-l-slate-300 shadow-none" 
                : "bg-white border-l-blue-500 shadow-sm hover:shadow-md"
            )}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => toggleTask(task)}
                  disabled={loading === task.id}
                  className="shrink-0 transition-transform active:scale-95"
                >
                  {task.status ? (
                    <CheckCircle2 className="w-8 h-8 text-slate-400" />
                  ) : (
                    <Circle className="w-8 h-8 text-blue-200 hover:text-blue-400" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide", mod.color)}>
                      {mod.text}
                    </span>
                  </div>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <button className="text-left group w-full">
                        <h3 className={cn(
                          "font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors flex items-center gap-1",
                          task.status && "line-through text-slate-500"
                        )}>
                          {task.name}
                          <Info className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-400" />
                        </h3>
                      </button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{task.name}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">训练量</span>
                          <p className="font-mono text-lg font-medium text-slate-900">{task.reps}</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                            <span className="w-1 h-4 bg-blue-500 rounded-full"></span>
                            医生嘱托
                          </h4>
                          <p className="text-slate-600 leading-relaxed bg-blue-50 p-3 rounded-lg text-sm border border-blue-100">
                            {task.cues}
                          </p>
                        </div>
                        {task.image_url && (
                          <img src={task.image_url} alt={task.name} className="w-full rounded-lg border border-slate-200" />
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{task.reps}</p>
                  
                  {task.name.toLowerCase().includes("wall sit") && !task.status && (
                    <div className="mt-3">
                      <WallSitTimer />
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
