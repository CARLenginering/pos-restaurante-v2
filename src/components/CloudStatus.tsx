import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { IconCloudCheck, IconCloudOff } from './icons'

interface CloudStatusProps {
  isPro: boolean
}

export function CloudStatus({ isPro }: CloudStatusProps) {
  const isOnline = useOnlineStatus()

  // Si el usuario es Free, no mostramos nada (porque siempre es local)
  if (!isPro) return null

  const isConnected = isOnline
  const color = isConnected ? 'var(--green)' : 'var(--amber)'
  const label = isConnected ? 'Sincronizado' : 'Sin conexión'
  const Icon = isConnected ? IconCloudCheck : IconCloudOff

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 8px',
        borderRadius: 6,
        background: isConnected ? 'var(--green-dim)' : 'var(--amber-dim)',
        color: color,
        fontSize: 11,
        fontWeight: 600,
        marginRight: 8,
      }}
      title={isConnected ? 'Conectado a la nube' : 'Trabajando en modo local'}
    >
      <Icon size={14} color={color} />
      <span>{label}</span>
    </div>
  )
}