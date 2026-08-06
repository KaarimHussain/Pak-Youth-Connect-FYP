const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1";

type ApiErrorPayload = {
  success?: false;
  error?: {
    code?: string;
    message?: string;
    details?: {
      fieldErrors?: Record<string, string[]>;
    };
  };
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: "STUDENT" | "NGO_ADMIN" | "PLATFORM_ADMIN";
  };
};

const SESSION_KEY = "cpy_session";

export const getSession = (): AuthSession | null => {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
};

export const setSession = (session: AuthSession | null): void => {
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

const parseErrorMessage = async (response: Response): Promise<string> => {
  try {
    const payload = (await response.json()) as ApiErrorPayload;
    const msg = payload.error?.message ?? `Request failed (${response.status})`;
    const fieldErrors = payload.error?.details?.fieldErrors;
    if (fieldErrors) {
      const firstKey = Object.keys(fieldErrors)[0];
      const firstMessage = firstKey ? fieldErrors[firstKey]?.[0] : undefined;
      if (firstMessage) return `${msg}: ${firstMessage}`;
    }
    return msg;
  } catch {
    return `Request failed (${response.status})`;
  }
};

const refreshAccessToken = async (refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> => {
  const response = await fetch(`${API_BASE}/auth/refresh-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken })
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const payload = await response.json();
  return payload.data;
};

export const apiRequest = async <T>(path: string, init: RequestInit = {}, retry = true): Promise<T> => {
  const session = getSession();
  const headers = new Headers(init.headers ?? {});
  const hasBody = typeof init.body !== "undefined";
  if (hasBody) headers.set("Content-Type", "application/json");
  if (session?.accessToken) headers.set("Authorization", `Bearer ${session.accessToken}`);

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers
  });

  if (response.status === 401 && retry && session?.refreshToken) {
    try {
      const tokens = await refreshAccessToken(session.refreshToken);
      setSession({ ...session, ...tokens });
      return apiRequest<T>(path, init, false);
    } catch {
      setSession(null);
      throw new Error("Your session has expired. Please sign in again.");
    }
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  const payload = await response.json();
  return payload.data as T;
};

export const authApi = {
  async login(email: string, password: string) {
    const response = await apiRequest<{ user: AuthSession["user"]; tokens: { accessToken: string; refreshToken: string } }>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) }
    );

    const session: AuthSession = {
      user: response.user,
      accessToken: response.tokens.accessToken,
      refreshToken: response.tokens.refreshToken
    };
    setSession(session);
    return session;
  },
  async logout() {
    const session = getSession();
    if (session?.refreshToken) {
      try {
        await apiRequest("/auth/logout", {
          method: "POST",
          body: JSON.stringify({ refreshToken: session.refreshToken })
        });
      } catch {
        // no-op
      }
    }
    setSession(null);
  },
  async registerStudent(input: {
    fullName: string;
    email: string;
    password: string;
    passwordConfirmation: string;
    acceptedTerms: boolean;
    dateOfBirth?: string;
    phone?: string;
    address?: string;
    city?: string;
    instituteName?: string;
  }) {
    await apiRequest("/auth/register/student", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },
  async verifyStudentEmail(email: string, code: string) {
    await apiRequest("/auth/verify-email/student", {
      method: "POST",
      body: JSON.stringify({ email, code })
    });
  },
  async forgotPassword(email: string) {
    await apiRequest("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email })
    });
  },
  async resetPassword(token: string, newPassword: string, confirmNewPassword: string) {
    await apiRequest("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, newPassword, confirmNewPassword })
    });
  }
};

export const opportunitiesApi = {
  list(params: URLSearchParams) {
    return apiRequest<{ items: Array<any>; meta: { page: number; pageSize: number; total: number } }>(`/opportunities?${params.toString()}`);
  },
  getRecommended() {
    return apiRequest<Array<any>>("/opportunities/me/recommended");
  },
  getById(opportunityId: string) {
    return apiRequest<any>(`/opportunities/${opportunityId}`);
  },
  listMyApplications() {
    return apiRequest<Array<any>>("/opportunities/me/applications");
  },
  apply(opportunityId: string, resumeUrl: string, coverLetter?: string) {
    return apiRequest("/opportunities/me/applications", {
      method: "POST",
      body: JSON.stringify({ opportunityId, resumeUrl, coverLetter })
    });
  },
  save(opportunityId: string) {
    return apiRequest("/opportunities/me/saved", {
      method: "POST",
      body: JSON.stringify({ opportunityId })
    });
  },
  listSaved() {
    return apiRequest<Array<any>>("/opportunities/me/saved");
  },
  unsave(opportunityId: string) {
    return apiRequest(`/opportunities/me/saved/${opportunityId}`, {
      method: "DELETE"
    });
  }
};

export const adminApi = {
  overview() {
    return apiRequest<any>("/admin/analytics/overview");
  },
  timeSeries(days = 30) {
    return apiRequest<any[]>(`/admin/analytics/time-series?days=${days}`);
  },
  geoDistribution(limit = 10) {
    return apiRequest<any[]>(`/admin/analytics/geo-distribution?limit=${limit}`);
  },
  listUsers(params: URLSearchParams) {
    return apiRequest<any>(`/admin/users?${params.toString()}`);
  },
  updateUserStatus(userId: string, status: "ACTIVE" | "SUSPENDED", reason?: string) {
    return apiRequest(`/admin/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, reason })
    });
  },
  listNgos(params: URLSearchParams) {
    return apiRequest<any>(`/admin/ngos?${params.toString()}`);
  },
  listOpportunities(params: URLSearchParams) {
    return apiRequest<any>(`/admin/opportunities?${params.toString()}`);
  },
  listReports(params: URLSearchParams) {
    return apiRequest<any>(`/admin/moderation/reports?${params.toString()}`);
  },
  moderateReport(reportId: string, action: "REMOVE_CONTENT" | "WARN_USER" | "DISMISS_REPORT", note?: string) {
    return apiRequest(`/admin/moderation/reports/${reportId}/action`, {
      method: "POST",
      body: JSON.stringify({ action, note })
    });
  },
  approveOpportunity(opportunityId: string) {
    return apiRequest(`/admin/opportunities/${opportunityId}/approve`, {
      method: "POST"
    });
  },
  rejectOpportunity(opportunityId: string, reason?: string) {
    return apiRequest(`/admin/opportunities/${opportunityId}/reject`, {
      method: "POST",
      body: JSON.stringify({ reason })
    });
  }
};

export const ngoVerificationApi = {
  queue(params: URLSearchParams) {
    return apiRequest<any>(`/ngo-verification/admin/queue?${params.toString()}`);
  },
  review(verificationApplicationId: string, decision: "APPROVE" | "REJECT", reason?: string) {
    return apiRequest(`/ngo-verification/admin/${verificationApplicationId}/review`, {
      method: "POST",
      body: JSON.stringify({ decision, reason })
    });
  }
};

export const ngoApi = {
  register(input: any) {
    return apiRequest("/ngo-verification/register", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },
  getProfile() {
    return apiRequest<any>("/ngo/profile");
  },
  updateProfile(input: {
    adminFullName?: string;
    missionStatement?: string;
    officialWebsite?: string;
    contactEmail?: string;
    contactPhone?: string | null;
  }) {
    return apiRequest("/ngo/profile", {
      method: "PATCH",
      body: JSON.stringify(input)
    });
  },
  dashboardSummary() {
    return apiRequest<any>("/ngo/dashboard-summary");
  },
  analytics() {
    return apiRequest<any>("/ngo/analytics");
  },
  listOpportunities(params: URLSearchParams) {
    return apiRequest<any>(`/ngo/opportunities?${params.toString()}`);
  },
  createOpportunity(input: any) {
    return apiRequest("/ngo/opportunities", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },
  updateOpportunity(opportunityId: string, input: any) {
    return apiRequest(`/ngo/opportunities/${opportunityId}`, {
      method: "PATCH",
      body: JSON.stringify(input)
    });
  },
  closeOpportunity(opportunityId: string) {
    return apiRequest(`/ngo/opportunities/${opportunityId}/close`, {
      method: "POST"
    });
  },
  publishOpportunity(opportunityId: string) {
    return apiRequest(`/ngo/opportunities/${opportunityId}/publish`, {
      method: "POST"
    });
  },
  listApplicants(params: URLSearchParams) {
    return apiRequest<any>(`/ngo/applicants?${params.toString()}`);
  },
  updateApplicantStatus(applicationId: string, status: "UNDER_REVIEW" | "INTERVIEW" | "ACCEPTED" | "REJECTED", message?: string) {
    return apiRequest(`/ngo/applications/${applicationId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, message })
    });
  }
};

export const studentApi = {
  getProfile() {
    return apiRequest<any>("/student/profile");
  },
  updateProfile(input: {
    fullName: string;
    dateOfBirth?: string | null;
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    instituteName?: string | null;
    skills?: string[];
  }) {
    return apiRequest("/student/profile", {
      method: "PATCH",
      body: JSON.stringify(input)
    });
  },
  getCertificates() {
    return apiRequest<any>("/student/certificates");
  }
};

export const notificationsApi = {
  list() {
    return apiRequest<{ items: Array<any>; unreadCount: number }>("/notifications/me");
  },
  markRead(notificationId: string) {
    return apiRequest("/notifications/me/mark-read", {
      method: "POST",
      body: JSON.stringify({ notificationId })
    });
  },
  markAllRead() {
    return apiRequest("/notifications/me/mark-read-all", {
      method: "POST"
    });
  }
};
