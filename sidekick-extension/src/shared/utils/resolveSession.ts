import { AuthApi } from "@/feature/auth/api";
import type { SessionState } from "@/shared/types/AuthType";
import { apiClientError } from "./apiClientError";

export async function resolveSession(): Promise<SessionState> {
  try {
    const session = await AuthApi.getSession();

    if (!session) {
      return { status: "unauthenticated" };
    }

    return {
      status: "authenticated",
      user: session.user,
    };
  } catch (error) {
    if (error instanceof apiClientError && error.status === 401) {
      return { status: "unauthenticated" };
    }

    const message =
      error instanceof Error && error.message !== "Failed to fetch"
        ? error.message
        : "Could not reach Sidekick. Check your connection and try again.";

    return { status: "error", message };
  }
}
