export function LoadingState() {
  return (
    <div className="min-h-screen flex items-center justify-center font-sans">
      <div className="text-center">
        <div className="relative">
          <div className="absolute inset-0 bg-azure/30 blur-3xl rounded-full animate-pulse"></div>
          <div className="relative text-7xl animate-spin" style={{ animationDuration: '3s' }}>
            ⬡
          </div>
        </div>
        <p className="text-mist mt-6 font-display tracking-wide animate-pulse">
          Loading RFCs...
        </p>
      </div>
    </div>
  );
}

