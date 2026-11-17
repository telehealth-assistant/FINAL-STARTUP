import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("TraceFresh Dashboard Runtime Error Caught:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-6 font-sans">
          <div className="max-w-2xl w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3 text-rose-600">
              <span className="text-3xl">⚠️</span>
              <h1 className="text-2xl font-bold">Dashboard Encountered a Runtime Error</h1>
            </div>

            <p className="text-slate-600 text-sm leading-relaxed">
              An unhandled exception occurred in the application component tree. Details are provided below:
            </p>

            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 overflow-x-auto text-rose-800 font-mono text-xs space-y-2">
              <p className="font-bold text-rose-700">{this.state.error?.toString()}</p>
              {this.state.errorInfo?.componentStack && (
                <pre className="text-slate-600 whitespace-pre-wrap text-[11px] leading-snug">
                  {this.state.errorInfo.componentStack}
                </pre>
              )}
            </div>

            <div className="flex gap-4">
              <button
                onClick={this.handleReload}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-xs text-sm cursor-pointer"
              >
                🔄 Reset to Home Overview
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold rounded-xl transition-all text-sm cursor-pointer"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
