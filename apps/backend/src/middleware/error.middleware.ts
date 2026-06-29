import { Elysia } from "elysia";
import { AppError } from "@hospital-saas/utils";

export const errorPlugin = (app: Elysia) =>
  app.onError(({ error, set, code }) => {
    console.error("Error:", error);
    
    if (error instanceof AppError) {
      set.status = error.statusCode;
      return {
        success: false,
        error: {
          message: error.message,
          code: error.code,
          details: error.details,
        },
      };
    }
    
    if (code === "VALIDATION") {
      set.status = 400;
      return {
        success: false,
        error: {
          message: "Validation error",
          code: "VALIDATION_ERROR",
          details: error.message,
        },
      };
    }
    
    if (code === "NOT_FOUND") {
      set.status = 404;
      return {
        success: false,
        error: {
          message: "Resource not found",
          code: "NOT_FOUND",
        },
      };
    }
    
    set.status = 500;
    return {
      success: false,
      error: {
        message: process.env.NODE_ENV === "development" ? error.message : "Internal server error",
        code: "INTERNAL_SERVER_ERROR",
      },
    };
  });
