import '../../styles/global.css';
import { useCallback, useEffect, useState } from "react";
import { AuthApi } from "@/feature/auth/api";
import MainRoute from "@/components/MainRoute";
import Header from "@/components/Header";
import TrackedMailsView from "@/pages/tracked-mails/TrackedMailsView";
import { resolveSession } from "@/shared/utils/resolveSession";
import type { SessionState } from "@/shared/types/AuthType";
import { apiClient } from "@/shared/api/client";

function App() {
  const [session, setSession] = useState<SessionState>({ status: "loading" });
  const [view, setView] = useState<"home" | "tracked">("home");
  const [mailData, setMailData] = useState<unknown>(null);
  const [mailError, setMailError] = useState<string | null>(null);
  const [mailReloadTick, setMailReloadTick] = useState(0);

  const loadSession = useCallback(async () => {
    setSession({ status: "loading" });
    const resolved = await resolveSession();
    setSession(resolved ?? { status: "unauthenticated" });
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (session.status !== "authenticated") {
      setView("home");
    }
  }, [session.status]);

  useEffect(() => {
    if (view !== "tracked" || session.status !== "authenticated") {
      return;
    }

    let cancelled = false;
    setMailError(null);

    const fetchMail = async () => {
      try {
        const data = await apiClient.get(`/api/mail/get?userId=${session.user.id}`);
        if (!cancelled) {
          setMailData(data);
        }
      } catch (error) {
        if (!cancelled) {
          setMailData(null);
          setMailError(
            error instanceof Error && error.message !== "Failed to fetch"
              ? error.message
              : "Could not load tracked emails. Check your connection and try again.",
          );
        }
      }
    };

    void fetchMail();

    return () => {
      cancelled = true;
    };
  }, [view, session, mailReloadTick]);

  const handleSignIn = async () => {
    await AuthApi.login();
  };

  const handleLogOut = async () => {
    try {
      await apiClient.post("/api/auth/logout");
    } catch {
      // Clear local popup state even if the network request fails.
    }
    setSession({ status: "unauthenticated" });
    setView("home");
  };

  if (view === "tracked" && session.status === "authenticated") {
    return (
      <TrackedMailsView
        onBack={() => setView("home")}
        mailData={mailData}
        mailError={mailError}
        onRetry={() => setMailReloadTick((n) => n + 1)}
      />
    );
  }

  return (
    <div className="w-[360px] bg-background text-foreground">
      <Header showSettings={session.status === "authenticated"} onHome={() => setView("home")}>
        {session.status === "authenticated" ? (
          <button onClick={() => setView("tracked")} className="rounded-md px-2 py-1 text-[10px] font-medium text-link hover:bg-muted hover:underline">
            Tracked Mails
          </button>
        ) : session.status === "unauthenticated" ? (
          <button
            className="text-link font-semibold hover:underline"
            onClick={() => handleSignIn()}>
            Sign In
          </button>
        ) : null}
      </Header>

      <main>
        <MainRoute
          session={session}
          handleSignIn={handleSignIn}
          handleLogOut={handleLogOut}
          onRetrySession={() => void loadSession()}
        />
      </main>
    </div>
  );
}

export default App;
