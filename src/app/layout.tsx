import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { I18nProvider } from '@/lib/i18n'
import { HowToProvider } from '@/lib/howToContext'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { CookieBanner } from '@/components/CookieBanner'
import { HowToDrawer } from '@/components/HowToDrawer'
import { HowToLayout } from '@/components/HowToLayout'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import { PaywallBanner } from '@/components/PaywallBanner'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Googleマップ複数経由地ルートビルダー | 旅行・ドライブ経路を簡単作成',
  description: '出発地・経由地（最大5箇所）・目的地を入力するだけでGoogleマップの複数経由地ルートを自動生成。旅行・ドライブ・営業回りの経路計画に。登録不要・完全無料。',
  openGraph: {
    title: 'Googleマップ複数経由地ルートビルダー | 旅行・ドライブ経路を簡単作成',
    description: '複数経由地のGoogleマップルートを一発生成。登録不要・完全無料。',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={inter.variable}>
      <body className="min-h-screen bg-gray-50 font-sans">
        <I18nProvider>
          <HowToProvider>
            <HowToLayout>
              <Header />
              {children}
              <Footer />
            </HowToLayout>
            <HowToDrawer />
            <FeedbackWidget />
            <PaywallBanner />
            <CookieBanner />
          </HowToProvider>
        </I18nProvider>
      </body>
    </html>
  )
}
