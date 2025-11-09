export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="relative">
        <div className="w-8 h-8 bg-blue-600 rounded-full animate-pulse"></div>
        <div className="w-8 h-8 bg-blue-300 rounded-full animate-spin-slow absolute top-0 left-0"></div>
      </div>
      <span className="ml-3 text-slate-600">Loading...</span>
    </div>
  )
}
