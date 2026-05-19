import React from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    
    console.error('[ErrorBoundary] Caught error:', {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo?.componentStack,
      timestamp: new Date().toISOString(),
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-pink-50 flex items-center justify-center px-4">
            <div className="bg-white rounded-3xl p-10 max-w-lg w-full text-center shadow-2xl animate-scale-in border border-slate-200">
                <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-100">
                    <AlertCircle className="w-10 h-10 text-red-500" />
                </div>
                <h1 className="text-3xl font-black mb-4 text-slate-800">Có lỗi xảy ra</h1>
                <p className="text-slate-500 mb-8 leading-relaxed">
                    Ứng dụng gặp sự cố bất ngờ. Vui lòng tải lại trang hoặc xem chi tiết lỗi bên dưới.
                </p>
                <div className="mb-8 p-4 bg-red-50 border border-red-100 rounded-xl text-left overflow-auto max-h-60">
                    <p className="text-red-700 font-bold text-xs mb-1 uppercase tracking-wider">Chi tiết lỗi (Gửi cho Admin):</p>
                    <code className="text-[10px] text-red-600 block whitespace-pre-wrap font-mono">
                        {this.state.error && this.state.error.toString()}
                        {"\n\nComponent Stack:\n"}
                        {this.state.errorInfo && this.state.errorInfo.componentStack}
                    </code>
                </div>

                <div className="grid grid-cols-1 gap-3">
                    <button
                        onClick={this.handleReload}
                        className="btn-onion w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 group shadow-lg shadow-sky-500/20"
                    >
                        <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                        Tải lại trang
                    </button>
                    
                    <button
                        onClick={this.handleGoHome}
                        className="w-full py-3 text-slate-500 hover:text-slate-800 transition flex items-center justify-center gap-2"
                    >
                        <Home className="w-4 h-4" />
                        Quay về trang chủ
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
