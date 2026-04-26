"use client";
import React, { Component, ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("UI Render Failure:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] bg-slate-900 border border-slate-700 rounded-2xl p-8 max-w-lg mx-auto mt-12 shadow-xl shadow-rose-500/10">
           <div className="w-16 h-16 bg-rose-500/20 text-rose-500 rounded-full flex items-center justify-center mb-6 text-3xl font-bold">!</div>
           <h2 className="text-xl text-slate-100 font-bold mb-2">Something went wrong rendering this component.</h2>
           <p className="text-slate-400 mb-6 text-center text-sm">{this.state.error?.message || "An unexpected rendering exception occurred."}</p>
           <button 
             onClick={() => { this.setState({ hasError: false }); window.location.reload(); }} 
             className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 rounded-lg text-white font-medium transition-all"
           >
             Reload View
           </button>
        </div>
      );
    }
    return this.props.children;
  }
}
