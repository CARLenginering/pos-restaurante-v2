import { useState } from 'react'
import type { UserRole } from '@/types'

interface LoginScreenProps {
  onLogin: (role: UserRole) => void
  businessName: string
}

export function LoginScreen({ onLogin, businessName }: LoginScreenProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('owner')

  const roles: { id: UserRole; label: string; desc: string; icon: string }[] = [
    { id: 'owner', label: 'Dueño', desc: 'Acceso total al sistema', icon: '👑' },
    { id: 'admin', label: 'Administrador', desc: 'Gestión del restaurante', icon: '💼' },
    { id: 'waiter', label: 'Mesero', desc: 'Toma de pedidos y cobros', icon: '🏃' },
    { id: 'cashier', label: 'Cajero', desc: 'Cobros y caja registradora', icon: '💰' },
  ]

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--bg)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 16,
          padding: 32,
          width: '100%',
          maxWidth: 420,
          boxShadow: '0 12px 40px rgba(44,31,20,0.1)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--dark)', fontFamily: "'Playfair Display', serif" }}>
            {businessName}
          </h1>
          <p style={{ fontSize: 13, color: 'var(--mid)', marginTop: 4 }}>
            Selecciona tu rol para continuar
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
          {roles.map(role => (
            <button
              key={role.id}
              onClick={() => setSelectedRole(role.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '16px',
                borderRadius: 10,
                border: `2px solid ${selectedRole === role.id ? 'var(--accent)' : 'var(--border)'}`,
                background: selectedRole === role.id ? 'var(--accent-dim)' : 'transparent',
                cursor: 'pointer',
                fontFamily: 'inherit',
                textAlign: 'left',
                transition: 'all 150ms',
              }}
            >
              <span style={{ fontSize: 24 }}>{role.icon}</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: selectedRole === role.id ? 'var(--accent)' : 'var(--dark)' }}>
                  {role.label}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{role.desc}</div>
              </div>
            </button>
          ))}
        </div>

        <button
          onClick={() => onLogin(selectedRole)}
          style={{
            width: '100%',
            height: 44,
            borderRadius: 8,
            border: 'none',
            background: 'var(--accent)',
            color: '#fff',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          Ingresar al sistema
        </button>
      </div>
    </div>
  )
}