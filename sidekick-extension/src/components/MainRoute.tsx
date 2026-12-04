import Loading from "./Loading";
import Login from "./Login";
import Dashboard from "@/pages/dashboard/components/DashBoard";
import type { SessionState } from "@/shared/types/AuthType";
import { RefreshCw, TriangleAlert } from "lucide-react";

interface MainRouteProps {
  session: SessionState;
  handleSignIn: () => void;
  handleLogOut: () => void;
  onRetrySession: () => void;
}

const MainRoute = ({
  session,
  handleSignIn,
  handleLogOut,
  onRetrySession,
}: MainRouteProps) => {
  switch (session.status) {
    case "loading":
      return <Loading />;

    case "unauthenticated":
      return <Login handleSignIn={handleSignIn} />;

    case "error":
      return (
        <div className="p-4">
          <div className="card p-5 text-center">
            <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-md bg-muted">
              <TriangleAlert className="size-5 text-destructive" />
            </div>
            <h2 className="text-[13px] font-semibold text-headline">
              Connection issue
            </h2>
            <p className="mt-1 text-[11px] text-caption">{session.message}</p>
            <button
              onClick={onRetrySession}
              className="mt-4 flex w-full items-center justify-center gap-1.5 btn-primary"
            >
              <RefreshCw className="size-3.5" />
              Retry
            </button>
          </div>
        </div>
      );

    case "authenticated":
      return session.user ? (
        <Dashboard user={session.user} handleLogOut={handleLogOut} />
      ) : (
        <Loading />
      );

    default:
      return null;
  }
};

export default MainRoute;
