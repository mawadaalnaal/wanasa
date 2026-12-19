import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Lalezar, Tajawal } from 'next/font/google'
import PwaRegister from './_components/PwaRegister'
import InstallButton from './_components/InstallButton'
import './globals.css'

const display = Lalezar({ subsets: ['arabic'], weight: '400', variable: '--display' })
const body = Tajawal({ subsets: ['arabic'], weight: ['400', '500', '700'], variable: '--body' })

export const metadata: Metadata = {
  title: 'وناسة',
  description: 'ألعاب جماعية أونلاين مع أصحابك',
  applicationName: 'وناسة',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'وناسة' },
  // كروم صار يعتبر apple-mobile-web-app-capable مهملة ويطلب mobile-web-app-capable
  other: { 'mobile-web-app-capable': 'yes' },
}

export const viewport: Viewport = {
  themeColor: '#1B1340',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${display.variable} ${body.variable}`}>
        {/* أشكال خلفية ناعمة متحرّكة */}
        <div className="bg" aria-hidden="true">
          <i /><i /><i /><i />
          <b /><b />
        </div>
        <PwaRegister />
        <InstallButton />
        {children}
      </body>
    </html>
  )
}
