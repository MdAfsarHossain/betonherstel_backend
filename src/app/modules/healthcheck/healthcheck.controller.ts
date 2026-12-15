import httpStatus from "http-status";
import catchAsync from "../../helpers/catchAsync";
import sendResponse from "../../helpers/sendResponse";
import { HealthcheckService } from "./healthcheck.service";

const checkDatabase = catchAsync(async (req, res) => {
  const result = await HealthcheckService.checkSupabase();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Database is reachable",
    data: result,
  });
});

// Liveness: the Node process is up and answering. No database call, so it is cheap to ping.
const checkServer = catchAsync(async (req, res) => {
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Server is running",
    data: {
      status: "ok",
      uptime_seconds: Math.round(process.uptime()),
      checked_at: new Date().toISOString(),
    },
  });
});

export const HealthcheckController = { checkDatabase, checkServer };
