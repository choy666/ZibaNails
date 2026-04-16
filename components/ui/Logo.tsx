'use client'

import Link from 'next/link'

interface LogoProps {
  variant?: 'public' | 'admin'
  className?: string
}

export function Logo({ variant = 'public', className = '' }: LogoProps) {
  const href = variant === 'admin' ? '/admin/dashboard' : '/'

  return (
    <Link href={href} className={`flex items-center space-x-2 group ${className}`}>
      <div className="relative flex items-center justify-center">
        {/* SVG Icon - Estilo uña/pestaña elegante */}
        <svg
          width="32"
          height="32"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="transition-transform duration-300 group-hover:scale-105"
        >
          {/* Fondo degradado */}
          <defs>
            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E75480" />
              <stop offset="100%" stopColor="#F78FB3" />
            </linearGradient>
            <linearGradient id="shineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.6)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>
          
          {/* Forma base de uña */}
          <path
            d="M20 2C12 2 6 8 6 16V28C6 32 10 36 14 36H26C30 36 34 32 34 28V16C34 8 28 2 20 2Z"
            fill="url(#logoGradient)"
          />
          
          {/* Brillo superior */}
          <ellipse
            cx="20"
            cy="12"
            rx="8"
            ry="4"
            fill="url(#shineGradient)"
            opacity="0.6"
          />
          
          {/* Detalle de cutícula */}
          <path
            d="M12 16C12 16 15 18 20 18C25 18 28 16 28 16"
            stroke="#FFF5F7"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.5"
          />
        </svg>
      </div>
      
      {/* Texto del logo */}
      <div className="flex flex-col">
        <span className="font-display text-xl sm:text-2xl font-semibold bg-gradient-to-r from-[#E75480] to-[#F78FB3] bg-clip-text text-transparent">
          Ziba Nails
        </span>
        {variant === 'admin' && (
          <span className="text-[10px] sm:text-xs text-gray-500 -mt-1 tracking-wider uppercase">
            Panel Admin
          </span>
        )}
      </div>
    </Link>
  )
}
