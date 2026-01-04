// ============================================================================
// VideoBlock Component
// ============================================================================

import React, { useState, useMemo } from 'react'
import type { VideoBlockContent, ThemeConfig } from '../../types'

interface VideoBlockProps {
  content: VideoBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

// Play Icon
const PlayIcon = ({ className = "w-16 h-16", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="currentColor" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
)

// Video source type
type VideoSource = 'youtube' | 'vimeo' | 'direct' | 'unknown'

// Extract video ID and source
const parseVideoUrl = (url: string): { source: VideoSource; id: string | null } => {
  if (!url) return { source: 'unknown', id: null }

  // YouTube patterns
  const youtubePatterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/
  ]
  
  for (const pattern of youtubePatterns) {
    const match = url.match(pattern)
    if (match) {
      return { source: 'youtube', id: match[1] }
    }
  }

  // Vimeo patterns
  const vimeoPatterns = [
    /vimeo\.com\/(\d+)/,
    /player\.vimeo\.com\/video\/(\d+)/
  ]
  
  for (const pattern of vimeoPatterns) {
    const match = url.match(pattern)
    if (match) {
      return { source: 'vimeo', id: match[1] }
    }
  }

  // Direct video file
  if (url.match(/\.(mp4|webm|ogg|mov)(\?.*)?$/i)) {
    return { source: 'direct', id: url }
  }

  return { source: 'unknown', id: null }
}

// YouTube Embed Component
const YouTubeEmbed = ({ 
  videoId, 
  autoplay = false,
  controls = true,
  loop = false,
  muted = false
}: { 
  videoId: string
  autoplay?: boolean
  controls?: boolean
  loop?: boolean
  muted?: boolean
}) => {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    autoplay: autoplay ? '1' : '0',
    controls: controls ? '1' : '0',
    loop: loop ? '1' : '0',
    mute: muted || autoplay ? '1' : '0',
    ...(loop ? { playlist: videoId } : {})
  })

  return (
    <iframe
      className="absolute inset-0 w-full h-full"
      src={`https://www.youtube.com/embed/${videoId}?${params.toString()}`}
      title="YouTube video"
      frameBorder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
    />
  )
}

// Vimeo Embed Component
const VimeoEmbed = ({ 
  videoId,
  autoplay = false,
  controls = true,
  loop = false,
  muted = false
}: { 
  videoId: string
  autoplay?: boolean
  controls?: boolean
  loop?: boolean
  muted?: boolean
}) => {
  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    controls: controls ? '1' : '0',
    loop: loop ? '1' : '0',
    muted: muted || autoplay ? '1' : '0',
    dnt: '1'
  })

  return (
    <iframe
      className="absolute inset-0 w-full h-full"
      src={`https://player.vimeo.com/video/${videoId}?${params.toString()}`}
      title="Vimeo video"
      frameBorder="0"
      allow="autoplay; fullscreen; picture-in-picture"
      allowFullScreen
    />
  )
}

// Direct Video Component
const DirectVideo = ({ 
  src,
  autoplay = false,
  controls = true,
  loop = false,
  muted = false,
  poster
}: { 
  src: string
  autoplay?: boolean
  controls?: boolean
  loop?: boolean
  muted?: boolean
  poster?: string
}) => (
  <video
    className="absolute inset-0 w-full h-full object-cover"
    src={src}
    autoPlay={autoplay}
    controls={controls}
    loop={loop}
    muted={muted || autoplay}
    poster={poster}
    playsInline
  />
)

export default function VideoBlock({ 
  content, 
  theme, 
  isEditing 
}: VideoBlockProps) {
  const [showVideo, setShowVideo] = useState(content.autoplay || false)

  // Parse video URL
  const { source, id } = useMemo(
    () => parseVideoUrl(content.videoUrl || ''),
    [content.videoUrl]
  )

  // Generate thumbnail URL
  const thumbnailUrl = useMemo(() => {
    if (content.thumbnail) return content.thumbnail
    
    if (source === 'youtube' && id) {
      return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`
    }
    
    return null
  }, [content.thumbnail, source, id])

  // If no valid video URL
  if (!content.videoUrl || source === 'unknown') {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-4">
        <div 
          className="p-4 rounded-full mb-4"
          style={{ backgroundColor: theme.mutedTextColor + '20' }}
        >
          <PlayIcon className="w-12 h-12" style={{ color: theme.mutedTextColor }} />
        </div>
        <p style={{ color: theme.mutedTextColor }}>
          {content.videoUrl ? 'Invalid video URL' : 'No video added'}
        </p>
        <p className="text-sm mt-2" style={{ color: theme.mutedTextColor + '80' }}>
          Supports YouTube, Vimeo, or direct video files
        </p>
      </div>
    )
  }

  const aspectRatioClasses = {
    '16:9': 'aspect-video',
    '4:3': 'aspect-[4/3]',
    '1:1': 'aspect-square',
    '9:16': 'aspect-[9/16]'
  }

  const aspectClass = aspectRatioClasses[content.aspectRatio || '16:9'] || 'aspect-video'

  return (
    <div className="h-full p-4 flex flex-col">
      {/* Caption - Top */}
      {content.caption && content.captionPosition === 'top' && (
        <p 
          className="text-center mb-3"
          style={{ color: theme.textColor }}
        >
          {content.caption}
        </p>
      )}

      {/* Video Container */}
      <div 
        className={`relative ${aspectClass} rounded-xl overflow-hidden flex-shrink-0`}
        style={{ backgroundColor: theme.backgroundColor }}
      >
        {/* Show thumbnail with play button if not autoplaying */}
        {!showVideo && thumbnailUrl ? (
          <button
            className="absolute inset-0 w-full h-full group"
            onClick={() => setShowVideo(true)}
            aria-label="Play video"
          >
            {/* Thumbnail */}
            <img 
              src={thumbnailUrl} 
              alt="Video thumbnail"
              className="w-full h-full object-cover"
            />
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
            
            {/* Play Button */}
            <div 
              className="absolute inset-0 flex items-center justify-center"
            >
              <div 
                className="w-16 h-16 rounded-full flex items-center justify-center transition-transform group-hover:scale-110"
                style={{ backgroundColor: theme.primaryColor }}
              >
                <PlayIcon className="w-8 h-8 text-white ml-1" />
              </div>
            </div>
          </button>
        ) : (
          <>
            {/* YouTube */}
            {source === 'youtube' && id && (
              <YouTubeEmbed 
                videoId={id}
                autoplay={content.autoplay}
                controls={content.controls !== false}
                loop={content.loop}
                muted={content.muted}
              />
            )}

            {/* Vimeo */}
            {source === 'vimeo' && id && (
              <VimeoEmbed 
                videoId={id}
                autoplay={content.autoplay}
                controls={content.controls !== false}
                loop={content.loop}
                muted={content.muted}
              />
            )}

            {/* Direct Video */}
            {source === 'direct' && id && (
              <DirectVideo 
                src={id}
                autoplay={content.autoplay}
                controls={content.controls !== false}
                loop={content.loop}
                muted={content.muted}
                poster={content.thumbnail}
              />
            )}
          </>
        )}
      </div>

      {/* Caption - Bottom */}
      {content.caption && content.captionPosition !== 'top' && (
        <p 
          className="text-center mt-3"
          style={{ color: theme.textColor }}
        >
          {content.caption}
        </p>
      )}
    </div>
  )
}
