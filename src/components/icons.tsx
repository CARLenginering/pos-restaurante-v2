interface IconProps {
  size?: number
  color?: string
}

/** Iconos de secciones del nav (14×14 por defecto) */
export const IconGrid = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <rect x="1.5" y="1.5" width="4.5" height="4.5" rx="1" stroke={color} strokeWidth="1.2" />
    <rect x="8" y="1.5" width="4.5" height="4.5" rx="1" stroke={color} strokeWidth="1.2" />
    <rect x="1.5" y="8" width="4.5" height="4.5" rx="1" stroke={color} strokeWidth="1.2" />
    <rect x="8" y="8" width="4.5" height="4.5" rx="1" stroke={color} strokeWidth="1.2" />
  </svg>
)

export const IconArrowDown = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path d="M7 2v10M3 8l4 4 4-4" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const IconChart = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path d="M2 11l3-4 3 2 4-6" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const IconMenu = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <rect x="2" y="3" width="10" height="8" rx="1.5" stroke={color} strokeWidth="1.2" />
    <path d="M4.5 6h5M4.5 8h3" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
  </svg>
)

export const IconSettings = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <circle cx="7" cy="7" r="2" stroke={color} strokeWidth="1.2" />
    <path
      d="M7 1.5V3M7 11v1.5M1.5 7H3M11 7h1.5M3.1 3.1l1 1M9.9 9.9l1 1M3.1 10.9l1-1M9.9 4.1l1-1"
      stroke={color}
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
)

export const IconChevronDown = ({ size = 10, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 10 10" fill="none">
    <path d="M2 3.5l3 3 3-3" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const IconClose = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path d="M2 2l10 10M12 2L2 12" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

export const IconReceipt = ({ size = 22, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none">
    <rect x="5" y="3" width="12" height="16" rx="1.5" stroke={color} strokeWidth="1.2" />
    <path d="M8 7h6M8 10h6M8 13h4" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
  </svg>
)

export const IconPosLogo = ({ size = 11, color = '#fff' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 11 11" fill="none">
    <rect x="1" y="2" width="9" height="7" rx="1" stroke={color} strokeWidth="1.1" />
    <path d="M3 5h5M3 7h3" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
  </svg>
)

export const IconCheck = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path d="M2.5 7l3 3 6-6" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const IconImage = ({ size = 16, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <rect x="2" y="4" width="12" height="9" rx="2" stroke={color} strokeWidth="1.2" />
    <circle cx="6" cy="7.5" r="1.5" fill={color} />
    <path d="M2 11l3-3 3 3 2-2 4 4" stroke={color} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const IconX = ({ size = 12, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none">
    <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)
export const IconEdit = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path
      d="M9.5 2.5l2 2L4.5 11.5H2.5v-2L9.5 2.5z"
      stroke={color}
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 4l2 2"
      stroke={color}
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  </svg>
)

export const IconCheckSmall = ({ size = 12, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none">
    <path
      d="M2 6l3 3 5-5"
      stroke={color}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
  
)
export const IconLock = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <rect
      x="2.5"
      y="6"
      width="9"
      height="6.5"
      rx="1.2"
      stroke={color}
      strokeWidth="1.2"
    />
    <path
      d="M4.5 6V4a2.5 2.5 0 0 1 5 0v2"
      stroke={color}
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <circle cx="7" cy="9.2" r="0.8" fill={color} />
  </svg>
)

export const IconWarning = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path
      d="M7 2L12.5 12H1.5L7 2z"
      stroke={color}
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path d="M7 6v3" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="7" cy="10.5" r="0.6" fill={color} />
  </svg>
)

export const IconTrash = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path
      d="M2.5 3.5h9M5 3.5V2.5h4v1M3.5 3.5l.6 8.2c0 .6.5 1.1 1.1 1.1h3.6c.6 0 1.1-.5 1.1-1.1l.6-8.2"
      stroke={color}
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)
export const IconEye = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
)

export const IconEyeOff = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
    <line x1="1" y1="1" x2="23" y2="23"></line>
  </svg>
)
export const IconCloudOff = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22.61 16.95A5 5 0 0 0 18 10h-1.26a8 8 0 0 0-7.05-6M5 5a8 8 0 0 0 4 15h9a5 5 0 0 0 1.7-.3"></path>
    <line x1="1" y1="1" x2="23" y2="23"></line>
  </svg>
)

export const IconCloudCheck = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path>
    <path d="M9 15l2 2 4-4"></path>
  </svg>
)
export const IconLogOut = ({ size = 14, color = 'currentColor' }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
    <polyline points="16 17 21 12 16 7"></polyline>
    <line x1="21" y1="12" x2="9" y2="12"></line>
  </svg>
)