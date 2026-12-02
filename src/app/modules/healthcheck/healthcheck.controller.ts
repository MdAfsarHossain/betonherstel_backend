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

export const HealthcheckController = { checkDatabase };
