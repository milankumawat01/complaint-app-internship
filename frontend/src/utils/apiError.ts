
import axios from "axios";

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const responseData = error.response?.data;

    if (typeof responseData?.message === "string") {
      return responseData.message;
    }

    if (typeof responseData?.detail === "string") {
      return responseData.detail;
    }

    if (error.response?.status === 401) {
      return "You are not authorized. Please login again.";
    }

    if (error.response?.status === 403) {
      return "You do not have permission to perform this action.";
    }

    if (error.response?.status === 404) {
      return "Requested resource was not found.";
    }

    if (error.response?.status && error.response.status >= 500) {
      return "Server error. Please try again later.";
    }

    if (error.code === "ERR_NETWORK") {
      return "Network error. Please check your internet connection.";
    }

    return error.message || "Something went wrong.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred.";
}
