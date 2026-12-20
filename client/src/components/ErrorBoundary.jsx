import React from "react";
class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // In production, send this to Sentry / LogRocket etc.
    console.error("UI crashed:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-6 text-center text-gray-800 dark:text-gray-100">
        <h2 className="text-2xl font-bold">Something went wrong</h2>
        <p className="text-gray-600 dark:text-gray-300">
          Reload the page to continue. If it keeps happening, try again later.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2.5 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700 transition duration-300"
        >
          Reload page
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
