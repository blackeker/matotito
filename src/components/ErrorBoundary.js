'use client';
import React from 'react';
import { AlertCircle } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-orange-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center border-4 border-rose-200 shadow-xl">
            <div className="text-6xl mb-4">😵</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Bir şeyler ters gitti!</h2>
            <p className="text-slate-500 mb-6 font-semibold text-sm">
              Endişelenme, hemen düzelteceğiz. Sayfayı yeniden yüklemeyi dene.
            </p>
            <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-xs font-mono mb-6">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{this.state.error?.message || 'Bilinmeyen hata'}</span>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="w-full py-3 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-2xl shadow-md border-b-4 border-rose-700 active:border-b-0 transition bouncy-btn"
            >
              🔄 Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
