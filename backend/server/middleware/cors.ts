import { defineEventHandler, getHeader, setResponseHeaders, setResponseStatus } from "h3";

export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event);
  const requestOrigin = getHeader(event, "origin");
  const allowedOrigins = [
    config.frontendUrl || "http://localhost:5173",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
  ];

  const allowOrigin =
    requestOrigin && allowedOrigins.includes(requestOrigin)
      ? requestOrigin
      : requestOrigin || allowedOrigins[0];

  setResponseHeaders(event, {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
    Vary: "Origin",
  });

  if (event.method === "OPTIONS") {
    setResponseStatus(event, 204);
    return "";
  }
});

