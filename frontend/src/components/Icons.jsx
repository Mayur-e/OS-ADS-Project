// ── SVG Icon Library ──
// All icons are 24x24 by default, can be sized with width/height props

export const Icons = {
  // Navigation & Control
  Play: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M8 5v14l11-7z"/>
    </svg>
  ),
  
  Pause: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
    </svg>
  ),
  
  Next: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M6 4h4v16H6V4zm10-2v20l10-10z"/>
    </svg>
  ),
  
  Prev: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M4 12l10-10v20L4 12zm12-8v16h4V4h-4z"/>
    </svg>
  ),
  
  SkipStart: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M4 18h3V6H4v12zm15-13v14L6 12l13-7z"/>
    </svg>
  ),
  
  SkipEnd: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M17 18h3V6h-3v12zM4 18l13-6-13-6v12z"/>
    </svg>
  ),
  
  // Algorithm Icons
  Search: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="11" cy="11" r="8"/>
      <path d="m21 21-4.35-4.35"/>
    </svg>
  ),
  
  Route: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="6" cy="6" r="3"/>
      <path d="M6 9v5.5c0 2 2 3.5 4 3.5s4-1.5 4-3.5V9"/>
      <circle cx="14" cy="18" r="3"/>
      <path d="M6 12h8"/>
    </svg>
  ),
  
  Network: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="6" cy="6" r="3"/>
      <circle cx="18" cy="6" r="3"/>
      <circle cx="6" cy="18" r="3"/>
      <circle cx="18" cy="18" r="3"/>
      <path d="M9 9l6 6M9 15l6-6M15 9l-6 6"/>
    </svg>
  ),
  
  Shuffle: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <polyline points="3 7 7 3 11 7"/>
      <polyline points="21 17 17 21 13 17"/>
      <line x1="7" y1="3" x2="9" y2="9"/>
      <line x1="17" y1="21" x2="15" y2="15"/>
    </svg>
  ),
  
  // System Icons
  Settings: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24M1 12h6m6 0h6m-16.78 7.78l4.24-4.24m5.08-5.08l4.24-4.24"/>
    </svg>
  ),
  
  Download: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  ),
  
  Upload: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="17 8 12 3 7 8"/>
      <line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  ),
  
  Trash: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <polyline points="3 6 5 6 21 6"/>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
      <line x1="10" y1="11" x2="10" y2="17"/>
      <line x1="14" y1="11" x2="14" y2="17"/>
    </svg>
  ),
  
  Reset: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <polyline points="23 4 23 10 17 10"/>
      <path d="M20.49 15a9 9 0 1 1-2-8.83"/>
    </svg>
  ),
  
  // Status Icons
  CheckCircle: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  ),
  
  AlertCircle: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
  
  XCircle: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="12" cy="12" r="10"/>
      <line x1="15" y1="9" x2="9" y2="15"/>
      <line x1="9" y1="9" x2="15" y2="15"/>
    </svg>
  ),
  
  Info: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="16" x2="12" y2="12"/>
      <line x1="12" y1="8" x2="12.01" y2="8"/>
    </svg>
  ),
  
  // Data Structure Icons
  Tree: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="12" cy="2" r="2"/>
      <line x1="12" y1="4" x2="12" y2="8"/>
      <circle cx="6" cy="10" r="2"/>
      <circle cx="18" cy="10" r="2"/>
      <line x1="12" y1="8" x2="6" y2="8"/>
      <line x1="12" y1="8" x2="18" y2="8"/>
      <line x1="6" y1="12" x2="6" y2="16"/>
      <line x1="18" y1="12" x2="18" y2="16"/>
      <circle cx="3" cy="18" r="2"/>
      <circle cx="9" cy="18" r="2"/>
      <circle cx="15" cy="18" r="2"/>
      <circle cx="21" cy="18" r="2"/>
    </svg>
  ),
  
  Graph: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="5" cy="5" r="3"/>
      <circle cx="19" cy="5" r="3"/>
      <circle cx="12" cy="17" r="3"/>
      <line x1="7" y1="7" x2="10" y2="15"/>
      <line x1="17" y1="7" x2="14" y2="15"/>
      <line x1="7" y1="7" x2="17" y2="7"/>
    </svg>
  ),
  
  // Object Icons
  Package: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
      <line x1="12" y1="22.08" x2="12" y2="12"/>
    </svg>
  ),
  
  Box: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.73z"/>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
      <line x1="12" y1="22.08" x2="12" y2="12.01"/>
    </svg>
  ),
  
  // Status Colors as filled circles
  Deadlock: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <circle cx="12" cy="12" r="10" fill="#ef4444"/>
      <circle cx="12" cy="12" r="8" fill="#fee2e2"/>
      <path d="M12 8v8M8 12h8" stroke="#dc2626" strokeWidth="2" fill="none"/>
    </svg>
  ),
  
  Safe: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <circle cx="12" cy="12" r="10" fill="#10b981"/>
      <path d="M10 12l2 2 4-4" stroke="white" strokeWidth="2" fill="none"/>
    </svg>
  ),
  
  Unknown: (props) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <circle cx="12" cy="12" r="10" fill="#6b7280"/>
      <circle cx="12" cy="12" r="8" fill="#e5e7eb"/>
      <text x="12" y="16" textAnchor="middle" fill="#4b5563" fontSize="12" fontWeight="bold">?</text>
    </svg>
  ),
  
  // Additional utility icons
  Close: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <line x1="18" y1="6" x2="6" y2="18"/>
      <line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  
  ChevronRight: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <polyline points="9 18 15 12 9 6"/>
    </svg>
  ),
  
  ChevronDown: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  ),
}

// Helper component for easy icon usage
export function Icon({ name, size = 24, className = "", ...props }) {
  const IconComponent = Icons[name]
  if (!IconComponent) return null
  
  return (
    <IconComponent 
      width={size} 
      height={size} 
      className={className}
      {...props}
    />
  )
}
