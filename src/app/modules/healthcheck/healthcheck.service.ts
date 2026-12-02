import httpStatus from "http-status";
import config from "../../../config";
import ApiError from "../../errors/ApiError";

// Asks the Supabase project (its REST API, not our own connection pool) for one row of the
// `healthcheck` table. Any 2xx answer means the project is awake and reachable.
const checkSupabase = async () => {
  const { url, api_key, auth_token } = config.supabase;
  if (!url || !api_key) {
    throw new ApiError(
      httpStatus.SERVICE_UNAVAILABLE,
      "The Supabase health check is not configured!",
    );
  }

  const started = Date.now();
  const response = await fetch(`${url}/rest/v1/healthcheck?select=id&limit=1`, {
    headers: {
      apikey: api_key,
      Authorization: `Bearer ${auth_token || api_key}`,
    },
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);

  if (!response) {
    throw new ApiError(
      httpStatus.SERVICE_UNAVAILABLE,
      "Supabase did not answer!",
    );
  }
  if (!response.ok) {
    throw new ApiError(
      httpStatus.SERVICE_UNAVAILABLE,
      `Supabase answered with status ${response.status}!`,
    );
  }

  return {
    status: "ok",
    latency_ms: Date.now() - started,
    checked_at: new Date().toISOString(),
  };
};

export const HealthcheckService = { checkSupabase };
