const API_URL = import.meta.env.VITE_API_URL
  ?? (import.meta.env.DEV ? "http://127.0.0.1:8000" : "");

export type CalculationResponse = {
  students: string[];
  roles: string[];
  n: number;
  r: number;
  formula: string;
  substitution: string;
  factorial_n: number;
  factorial_n_minus_r: number;
  calculation_steps: string[];
  result: number;
};

export type ArrangementResponse = {
  total_count: number;
  calculation: CalculationResponse;
  verification: {
    formula_count: number;
    generated_count: number;
    matches: boolean;
  };
  assignments: Array<{ number: number; mapping: Record<string, string> }>;
};

export type LessonDetails = {
  calculation: CalculationResponse;
  concepts: {
    permutation: string;
    factorial: string;
    order_matters: string;
    no_repetition: string;
    why_not_combination: string;
    artifact_1_connection: string;
  };
  sample_assignments: Array<Record<string, string>>;
};

export type TutorTopic = "group-fundamentals" | "cyclic" | "abelian" | "permutations" | "dihedral";
export type TutorMode = "explain" | "hint" | "step-by-step" | "check" | "generate";
export type TutorHistoryItem = { role: "user" | "tutor"; content: string };
export type TutorStatus = {
  enabled: boolean;
  providerConfigured: boolean;
  rateLimitActive: boolean;
  rateLimitMode: "shared" | "instance" | "unavailable";
};
export type TutorResponse = { message: string; topic: TutorTopic; mode: TutorMode };

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      detail = body.detail || detail;
    } catch {
      // Keep the HTTP status fallback.
    }
    throw new Error(detail);
  }
  return response.json();
}

export const api = {
  tutorStatus: () => request<TutorStatus>("/api/tutor/status"),
  tutorChat: (topic: TutorTopic, mode: TutorMode, question: string, history: TutorHistoryItem[]) =>
    request<TutorResponse>("/api/tutor/chat", {
      method: "POST",
      body: JSON.stringify({ topic, mode, question, history }),
    }),
  cyclic: (n: number) => request<any>(`/api/cyclic?n=${n}`),
  cyclicOperation: (n: number, a: number, b: number) =>
    request<any>(`/api/cyclic/operation?n=${n}&a=${a}&b=${b}`),
  abelianClassify: (n: number) => request<any>(`/api/abelian/classify?n=${n}`),
  abelianProduct: (factors: number[]) =>
    request<any>(`/api/abelian/product`, { method: "POST", body: JSON.stringify({ factors }) }),
  abelianCompare: (left: number[], right: number[]) =>
    request<any>(`/api/abelian/compare`, { method: "POST", body: JSON.stringify({ left, right }) }),
  permutationAnalyze: (permutation: number[]) =>
    request<any>(`/api/permutations/analyze`, { method: "POST", body: JSON.stringify({ permutation }) }),
  symmetric: (n: number, alternating = false) =>
    request<any>(`/api/permutations/symmetric?n=${n}&alternating=${alternating}`),
  permutationCompose: (left: number[], right: number[]) =>
    request<any>(`/api/permutations/compose`, { method: "POST", body: JSON.stringify({ left, right }) }),
  permutationExamples: () => request<any>("/api/permutations/examples"),
  permutationOrderSix: () => request<any>("/api/permutations/order-six-example"),
  dihedral: (n: number) => request<any>(`/api/dihedral?n=${n}`),
  dihedralOperation: (n: number, left: string, right: string) =>
    request<any>(`/api/dihedral/operation?n=${n}&left=${left}&right=${right}`),
  dihedralVertexAction: (n: number, element: string) =>
    request<any>(`/api/dihedral/vertex-action?n=${n}&element=${element}`),
  cayley: (groupType: "cyclic" | "abelian" | "dihedral" | "permutation", parameter: number, factors?: number[]) =>
    request<any>(`/api/cayley`, {
      method: "POST",
      body: JSON.stringify({ group_type: groupType, parameter, factors }),
    }),
  realLifeDetails: () => request<LessonDetails>("/api/real-life-problem/details"),
  realLifeCalculate: (students: string[], roles: string[]) =>
    request<CalculationResponse>("/api/real-life-problem/calculate", {
      method: "POST",
      body: JSON.stringify({ students, roles }),
    }),
  realLifeGenerate: (students: string[], roles: string[]) =>
    request<ArrangementResponse>("/api/real-life-problem/generate", {
      method: "POST",
      body: JSON.stringify({ students, roles }),
    }),
};
