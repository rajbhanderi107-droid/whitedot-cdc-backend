import { Router } from "express";
import {
  createPublicCalculatorSubmission,
  createPublicInquiry,
  createPublicQuoteRequest,
  createPublicSampleRequest,
} from "../controllers/public.controller.js";
import { publicFormLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import { calculatorSubmissionSchema, inquirySchema, quoteRequestSchema, sampleRequestSchema } from "../validators/schemas.js";

export const publicRouter = Router();

publicRouter.post("/inquiry", publicFormLimiter, validateBody(inquirySchema), createPublicInquiry);
publicRouter.post("/quote-request", publicFormLimiter, validateBody(quoteRequestSchema), createPublicQuoteRequest);
publicRouter.post("/sample-request", publicFormLimiter, validateBody(sampleRequestSchema), createPublicSampleRequest);
publicRouter.post("/calculator-submission", publicFormLimiter, validateBody(calculatorSubmissionSchema), createPublicCalculatorSubmission);
