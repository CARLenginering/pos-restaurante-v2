import type { TableStatus } from '@/types'
import { STATUS_META } from '@/constants'

interface TableGraphicProps {
  status: TableStatus
  id: number
  /** Nombre personalizado (si existe, reemplaza el número) */
  label?: string
  itemCount?: number
  size?: number
}

export function TableGraphic({
  status,
  id,
  label,
  itemCount = 0,
  size = 70,
}: TableGraphicProps) {
  const meta = STATUS_META[status]
  const cx = 35
  const cy = 35
  const r = 22
  const chairR = 6
  const chairDist = r + chairR + 3

  const chairs = [
    { x: cx, y: cy - chairDist },
    { x: cx, y: cy + chairDist },
    { x: cx - chairDist, y: cy },
    { x: cx + chairDist, y: cy },
  ]

  const chairColor = status === 'available' ? '#C4B9AD' : meta.color
  const display = label ?? String(id)
  // Si el nombre es largo, lo acortamos
  const truncated = display.length > 6 ? display.slice(0, 6) : display
  const fontSize = display.length > 6 ? 9 : display.length > 4 ? 11 : 13

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 70 70"
      fill="none"
      role="img"
      aria-label={`Mesa ${display} — ${meta.label}`}
    >
      {chairs.map((ch, i) => (
        <line
          key={`leg-${i}`}
          x1={ch.x}
          y1={ch.y}
          x2={cx}
          y2={cy}
          stroke={chairColor}
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.15"
        />
      ))}
      {chairs.map((ch, i) => (
        <circle key={`chair-${i}`} cx={ch.x} cy={ch.y} r={chairR} fill={chairColor} opacity="0.6" />
      ))}
      <circle cx={cx} cy={cy} r={r} fill={meta.bg} stroke={meta.color} strokeWidth="1.6" />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={fontSize}
        fontWeight="700"
        fill={meta.color}
        fontFamily="Inter, sans-serif"
      >
        {truncated}
      </text>
      {itemCount > 0 && (
        <>
          <circle cx={cx + 14} cy={cy - 14} r="7.5" fill={meta.color} />
          <text
            x={cx + 14}
            y={cy - 14}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="8"
            fontWeight="700"
            fill="white"
            fontFamily="Inter, sans-serif"
          >
            {itemCount}
          </text>
        </>
      )}
    </svg>
  )
}