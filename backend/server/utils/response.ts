import { setResponseStatus, type H3Event } from "h3";

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export function ok<T>(data: T, event?: H3Event, statusCode = 200): ApiResponse<T> {
  if (event && statusCode !== 200) {
    setResponseStatus(event, statusCode);
  }
  return {
    success: true,
    data,
    error: null,
  };
}

export function fail(
  event: H3Event,
  statusCode: number,
  message: string
): ApiResponse<null> {
  setResponseStatus(event, statusCode);
  return {
    success: false,
    data: null,
    error: message,
  };
}

