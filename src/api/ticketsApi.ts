import type {
  CreateTicketRequest,
  TicketPriority,
  TicketResponse,
  TicketStatus,
  TicketType,
  UpdateTicketRequest,
} from "../types/ticket";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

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

  const contentType = response.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json().catch(() => ({})) : {};

  if (!response.ok) {
    throw new ApiError({
      status: response.status,
      ...(typeof data === "object" && data !== null ? data : {}),
      message:
        (typeof data === "object" && data !== null && "message" in data && data.message) ||
        (!isJson
          ? `Expected JSON from ${path}, got ${contentType || "non-JSON"}. Check VITE_API_BASE_URL.`
          : undefined),
    });
  }

  if (!isJson) {
    throw new ApiError({
      status: response.status,
      message: `Expected JSON from ${path}, got ${contentType || "non-JSON"}. Check VITE_API_BASE_URL.`,
    });
  }

  return data as T;
}

export const ticketsApi = {
  async list(filters: TicketFilters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.set("status", filters.status);
    if (filters.priority) params.set("priority", filters.priority);
    if (filters.type) params.set("type", filters.type);
    const qs = params.toString();
    const data = await request<unknown>(`/api/tickets${qs ? `?${qs}` : ""}`);
    if (!Array.isArray(data)) {
      throw new ApiError({
        status: 502,
        message: "Unexpected tickets response format (expected an array).",
      });
    }
    return data as TicketResponse[];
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
