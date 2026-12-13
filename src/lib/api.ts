export class ApiError extends Error {
  status: number;
  code: string;
  issues?: Array<{ path: string; message: string }>;
  details?: unknown;

  constructor(
    status: number,
    code: string,
    message?: string,
    issues?: Array<{ path: string; message: string }>,
    details?: unknown
  ) {
    super(message || code);
    this.status = status;
    this.code = code;
    this.issues = issues;
    this.details = details;
  }
}

interface ApiOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  csrf?: string;
}

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  if (options.csrf) headers.set("x-csrf-token", options.csrf);

  let res: Response;
  try {
    res = await fetch(path, {
      ...options,
      headers,
      credentials: "include",
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiError(0, "NETWORK", "Server neodpovídá. Zkontrolujte připojení a zkuste to znovu.");
  }

  if (res.status === 204) return undefined as T;

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const body = (data ?? {}) as {
      error?: string;
      message?: string;
      issues?: Array<{ path: string; message: string }>;
      details?: unknown;
    };
    throw new ApiError(
      res.status,
      body.error || "REQUEST_FAILED",
      body.message,
      body.issues,
      body.details
    );
  }
  return data as T;
}

export function errorMessage(err: unknown, fallback = "Něco se pokazilo."): string {
  if (err instanceof ApiError) {
    if (err.status === 429) return "Příliš mnoho požadavků. Zkuste to prosím za chvíli.";
    if (err.issues?.length) return err.issues[0].message;
    if (err.code === "NETWORK") return err.message;
    return err.message || fallback;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
