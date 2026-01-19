import { Loader } from './Loader'

/**
 * Loading Fallback Component
 * Used as fallback for React.lazy() code splitting
 */
const LoadingFallback = () => {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <Loader text="Loading Valanthir Admin..." size="md" color="white" />
    </div>
  )
}

export default LoadingFallback

