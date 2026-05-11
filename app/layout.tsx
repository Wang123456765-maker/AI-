/**
 * @file layout.tsx
 * @description 应用根布局组件
 *
 * 功能说明：
 * - 定义页面的元数据（标题、描述），供搜索引擎和浏览器使用
 * - 提供全局样式重置（margin: 0）确保跨浏览器一致性
 * - 设置中文字符集支持
 * - 添加 PWA 支持（manifest、theme-color）
 *
 * Next.js App Router 规范：
 * - layout.tsx 是服务端组件，不能使用 useState、useEffect 等客户端钩子
 * - metadata 对象用于配置页面的 <title>、<meta> 等标签
 */

import type { Metadata } from 'next'

/**
 * 页面元数据配置
 * @description 定义页面的标题和描述，这些信息会出现在：
 * - 浏览器标签页标题
 * - 搜索引擎结果页面（SERP）
 * - 社交媒体分享时的预览卡片
 */
export const metadata: Metadata = {
  title: 'AI 文案助手',
  description: '输入产品描述或想法，AI 为你生成吸引人的营销文案',
  manifest: '/manifest.json',
  themeColor: '#667eea',
  viewport: 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no',
}

/**
 * 根布局组件
 * @description Next.js App Router 的根布局，所有页面都会嵌套在此布局内
 *
 * @param children - 子组件，即当前激活的页面内容（由 page.tsx 渲染）
 *
 * @remarks
 * - 使用 React.FC 的 children prop 类型，确保类型安全
 * - html lang="zh-CN" 声明文档语言，有助于屏幕阅读器和搜索引擎
 * - body 的 margin: 0 消除浏览器默认边距
 * - fontFamily 设置系统默认无衬线字体，保证跨平台一致性
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icon-192x192.png" />
        <meta name="theme-color" content="#667eea" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="AI文案助手" />
      </head>
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        {children}
      </body>
    </html>
  )
}
