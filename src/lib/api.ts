export interface PreCheckData {
  date: string;
  stiffness_score: number;
  last_night_pain: number;
  symptoms: string[];
}

export interface Task {
  id: number;
  name: string;
  module: string;
  reps: string;
  cues: string;
  image_url: string;
  status: number; // 0 or 1
}

export interface FeedbackData {
  date: string;
  pain_score: number;
  notes: string;
}

export interface HistoryItem {
  date: string;
  pain_score: number | null;
  completion_rate: number;
}

export const api = {
  login: async (password: string) => {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error("API Error (Non-JSON):", text);
      throw new Error(`Server Error (${res.status}): Please check console for details.`);
    }

    if (!res.ok) {
      throw new Error(data.error || "Login failed");
    }
    return data;
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    const res = await fetch("/api/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldPassword, newPassword }),
    });

    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error("API Error (Non-JSON):", text);
      throw new Error(`Server Error (${res.status}): Please check console for details.`);
    }

    if (!res.ok) {
      throw new Error(data.error || "Change password failed");
    }
    return data;
  },

  getStatus: async (date?: string) => {
    const res = await fetch(`/api/status?date=${date || ""}`);
    return res.json();
  },

  submitPreCheck: async (data: PreCheckData) => {
    const res = await fetch("/api/pre-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  toggleTask: async (id: number, status: boolean) => {
    const res = await fetch("/api/tasks/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    return res.json();
  },

  submitFeedback: async (data: FeedbackData) => {
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  getHistory: async () => {
    const res = await fetch("/api/history");
    return res.json();
  },
};
