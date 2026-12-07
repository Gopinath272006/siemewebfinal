import { Component } from "react";
import { Link } from "react-router-dom";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("[sieme-ui-error]", error?.message, info?.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white text-zinc-950 flex items-center justify-center px-6 py-12">
          <div className="max-w-md w-full glass-card rounded-2xl p-8 text-center space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-teal-600 font-semibold">
              Something Went Wrong
            </p>
            <h1 className="text-3xl text-zinc-950">
              We hit an unexpected issue
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Please reload the page or return home. If this continues, email{" "}
              <a href="mailto:info@sieme.in" className="text-teal-600 font-semibold">
                info@sieme.in
              </a>
              .
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-xl bg-blue-950 hover:bg-teal-600 text-white text-sm font-semibold transition cursor-pointer"
              >
                Reload Page
              </button>
              <Link
                to="/"
                onClick={() => this.setState({ hasError: false })}
                className="px-5 py-2.5 rounded-xl border border-zinc-300 hover:bg-zinc-950 hover:text-white text-zinc-900 text-sm font-semibold transition"
              >
                Go Home
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
