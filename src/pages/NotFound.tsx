/**
 * NotFound Page (404)
 * 
 * Displayed when a user navigates to a non-existent route
 */

import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="text-center animate-slide-up">
        {/* Fun 404 illustration */}
        <div className="mb-6">
          <div className="text-8xl font-black text-gradient animate-float">
            404
          </div>
          <div className="flex justify-center gap-4 mt-4">
            <span className="text-5xl animate-wiggle">😵</span>
            <span className="text-5xl animate-bounce-subtle" style={{ animationDelay: '0.2s' }}>❓</span>
            <span className="text-5xl animate-wiggle" style={{ animationDelay: '0.4s' }}>🔍</span>
          </div>
        </div>

        {/* Message */}
        <div className="card-cartoon max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-foreground mb-3">
            الصفحة غير موجودة!
          </h1>
          <p className="text-muted-foreground mb-6">
            يبدو أنك ضللت الطريق... لا تقلق، يمكنك العودة للعبة!
          </p>

          <Link
            to="/"
            className="btn-primary inline-flex items-center gap-2"
          >
            <span>🏠</span>
            العودة للرئيسية
          </Link>
        </div>

        {/* Fun footer */}
        <p className="text-sm text-muted-foreground mt-6 animate-pulse">
          🎮 X-O Online في انتظارك!
        </p>
      </div>
    </div>
  );
};

export default NotFound;

