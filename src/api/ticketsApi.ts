import type {
  CreateTicketRequest,
  TicketPriority,
  TicketResponse,
  TicketStatus,
  TicketType,
  UpdateTicketRequest,
} from "../types/ticket";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

export interface ApiErrorPayload {
  timestamp?: string;
  status: number;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
}

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(payload: ApiErrorPayload) {
    super(payload.message ?? payload.error ?? `Request failed (${payload.status})`);
    this.status = payload.status;
    this.fieldErrors = payload.fieldErrors;
  }
}

export interface TicketFilters {
  status?: TicketStatus | "";
  priority?: TicketPriority | "";
  type?: TicketType | "";
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError({ status: response.status, ...data });
  }
  return data as T;
}

export const ticketsApi = {
  list(filters: TicketFilters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.set("status", filters.status);
    if (filters.priority) params.set("priority", filters.priority);
    if (filters.type) params.set("type", filters.type);
    const qs = params.toString();
    return request<TicketResponse[]>(`/api/tickets${qs ? `?${qs}` : ""}`);
  },
  getById(id: string) {
    return request<TicketResponse>(`/api/tickets/${encodeURIComponent(id)}`);
  },
  create(payload: CreateTicketRequest) {
    return request<TicketResponse>("/api/tickets", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  update(id: string, payload: UpdateTicketRequest) {
    return request<TicketResponse>(`/api/tickets/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  remove(id: string) {
    return request<void>(`/api/tickets/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};
