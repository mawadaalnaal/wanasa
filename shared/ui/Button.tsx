import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'solid' | 'ghost'
  children: ReactNode
}

/** الزر الأساسي المشترك — solid (وردي) أو ghost (محدّد) */
export default function Button({ variant = 'solid', className = '', children, ...rest }: Props) {
  const cls = `btn${variant === 'ghost' ? ' ghost' : ''}${className ? ' ' + className : ''}`
  return <button {...rest} className={cls}>{children}</button>
}
