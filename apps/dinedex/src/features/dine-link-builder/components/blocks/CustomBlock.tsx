// ============================================================================
// CustomBlock Component
// ============================================================================

import React, { useMemo } from 'react'
import type { CustomBlockContent, ThemeConfig } from '../../types'

interface CustomBlockProps {
  content: CustomBlockContent
  theme: ThemeConfig
  isEditing?: boolean
}

// Code Icon
const CodeIcon = ({ className = "w-8 h-8", style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
  </svg>
)

// Text Content Renderer
const TextContent = ({ 
  text, 
  theme 
}: { 
  text: string
  theme: ThemeConfig
}) => {
  // Simple markdown-like parsing
  const renderFormattedText = useMemo(() => {
    // Split by line breaks
    const lines = text.split('\n')
    
    return lines.map((line, i) => {
      // Heading 2 (## text)
      if (line.startsWith('## ')) {
        return (
          <h2 
            key={i}
            className="text-xl font-bold mb-2"
            style={{ color: theme.textColor }}
          >
            {line.substring(3)}
          </h2>
        )
      }
      
      // Heading 3 (### text)
      if (line.startsWith('### ')) {
        return (
          <h3 
            key={i}
            className="text-lg font-semibold mb-2"
            style={{ color: theme.textColor }}
          >
            {line.substring(4)}
          </h3>
        )
      }

      // Bullet points (- text or * text)
      if (line.match(/^[-*] /)) {
        return (
          <li 
            key={i}
            className="ml-4 list-disc"
            style={{ color: theme.textColor }}
          >
            {line.substring(2)}
          </li>
        )
      }

      // Empty line
      if (line.trim() === '') {
        return <br key={i} />
      }

      // Regular paragraph
      return (
        <p 
          key={i}
          className="mb-2"
          style={{ color: theme.textColor }}
        >
          {line}
        </p>
      )
    })
  }, [text, theme])

  return <>{renderFormattedText}</>
}

// HTML Content Renderer (sanitized)
const HtmlContent = ({ 
  html, 
  theme,
  isEditing 
}: { 
  html: string
  theme: ThemeConfig
  isEditing?: boolean
}) => {
  // In edit mode, show preview warning
  if (isEditing) {
    return (
      <div className="space-y-4">
        <div 
          className="p-3 rounded-lg border-2 border-dashed flex items-center gap-2"
          style={{ 
            borderColor: theme.mutedTextColor + '40',
            backgroundColor: theme.mutedTextColor + '10'
          }}
        >
          <CodeIcon className="w-5 h-5" style={{ color: theme.mutedTextColor }} />
          <span style={{ color: theme.mutedTextColor }}>
            Custom HTML Block
          </span>
        </div>
        <div 
          className="text-sm"
          style={{ color: theme.mutedTextColor }}
        >
          Preview: HTML content will render on the live site
        </div>
      </div>
    )
  }

  // Basic XSS protection - remove script tags
  const sanitizedHtml = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '')

  return (
    <div 
      className="custom-html-content"
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
      style={{
        // Apply theme colors as CSS variables for styling
        '--text-color': theme.textColor,
        '--primary-color': theme.primaryColor,
        '--secondary-color': theme.secondaryColor,
        '--muted-color': theme.mutedTextColor,
        '--bg-color': theme.backgroundColor,
      } as React.CSSProperties}
    />
  )
}

export default function CustomBlock({ 
  content, 
  theme, 
  isEditing 
}: CustomBlockProps) {
  const contentType = content.contentType || 'text'

  // Empty state
  if (!content.content && !content.htmlContent) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-4">
        <CodeIcon 
          className="w-12 h-12 mb-4"
          style={{ color: theme.mutedTextColor }}
        />
        <p style={{ color: theme.mutedTextColor }}>
          Add custom content
        </p>
        <p className="text-sm mt-2" style={{ color: theme.mutedTextColor + '80' }}>
          Supports text formatting or custom HTML
        </p>
      </div>
    )
  }

  // Text alignment classes
  const alignmentClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right'
  }

  const alignment = alignmentClasses[content.textAlign || 'left']

  return (
    <div 
      className={`h-full p-4 overflow-auto ${alignment}`}
      style={{
        backgroundColor: content.backgroundColor || 'transparent'
      }}
    >
      {/* Title */}
      {content.title && (
        <h3 
          className="font-bold text-xl mb-4"
          style={{ color: theme.textColor }}
        >
          {content.title}
        </h3>
      )}

      {/* Content based on type */}
      {contentType === 'text' && content.content && (
        <TextContent text={content.content} theme={theme} />
      )}

      {contentType === 'html' && content.htmlContent && (
        <HtmlContent 
          html={content.htmlContent} 
          theme={theme} 
          isEditing={isEditing} 
        />
      )}
    </div>
  )
}

// CSS for custom HTML content styling
// This can be added to your global CSS file
/*
.custom-html-content {
  color: var(--text-color);
}

.custom-html-content h1,
.custom-html-content h2,
.custom-html-content h3,
.custom-html-content h4 {
  color: var(--text-color);
  margin-bottom: 0.5rem;
}

.custom-html-content a {
  color: var(--primary-color);
  text-decoration: underline;
}

.custom-html-content a:hover {
  color: var(--secondary-color);
}

.custom-html-content p {
  margin-bottom: 0.5rem;
}

.custom-html-content ul,
.custom-html-content ol {
  margin-left: 1rem;
  margin-bottom: 0.5rem;
}

.custom-html-content img {
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
}
*/
