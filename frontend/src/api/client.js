const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

async function requestJson(
  path,
  { method = "GET", body, signal, timeoutMs = 45000 } = {}
) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort("timeout"), timeoutMs);

  const onExternalAbort = () => controller.abort("cancelled");
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      const err = new Error("Aborted");
      err.name = "AbortError";
      throw err;
    }
    signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const headers = { Accept: "application/json" };
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const error = new Error(
        payload?.message || `Lỗi máy chủ (HTTP ${response.status}).`
      );
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  } catch (err) {
    if (controller.signal.aborted && controller.signal.reason === "timeout") {
      const timeoutError = new Error(
        "Máy chủ phản hồi quá lâu. Vui lòng thử lại sau vài giây."
      );
      timeoutError.isTimeout = true;
      throw timeoutError;
    }
    if (err.name === "AbortError" || controller.signal.reason === "cancelled") {
      const abortErr = new Error("Request cancelled");
      abortErr.name = "AbortError";
      throw abortErr;
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", onExternalAbort);
    }
  }
}

export function fetchHealth(options) {
  return requestJson("/health", options);
}

export function fetchCenter(options) {
  return requestJson("/api/center", options);
}

export function fetchCourses({ openOnly = false, sort = "", signal } = {}) {
  const params = new URLSearchParams();
  if (openOnly) {
    params.set("status", "true");
  }
  if (sort) {
    params.set("sort", sort);
  }
  const qs = params.toString();
  return requestJson(`/api/courses${qs ? `?${qs}` : ""}`, { signal });
}

export function searchCourses({ name, openOnly = false, signal } = {}) {
  const params = new URLSearchParams();
  params.set("name", name.trim());
  if (openOnly) {
    params.set("status", "true");
  }
  return requestJson(`/api/courses/search?${params.toString()}`, { signal });
}

export function fetchCourseById(id, options) {
  return requestJson(`/api/courses/${encodeURIComponent(id)}`, options);
}

export function createCourse(payload) {
  return requestJson("/api/courses", { method: "POST", body: payload });
}

export function updateCourse(id, payload) {
  return requestJson(`/api/courses/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: payload
  });
}

export function deleteCourse(id) {
  return requestJson(`/api/courses/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
}
