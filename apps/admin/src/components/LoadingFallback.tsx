import { Loader } from './Loader'

/**
 * Loading Fallback Component
 * Used as fallback for React.lazy() code splitting
 */
const LoadingFallback = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Loader text="Loading..." size="md" />
    </div>
  )
}

export default LoadingFallback

