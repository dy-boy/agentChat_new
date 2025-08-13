import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import App from './App'
import './index.css'

// 设置 dayjs 中文
dayjs.locale('zh-cn')

// Ant Design 主题配置
const antdTheme = {
  algorithm: [theme.darkAlgorithm],
  token: {
    colorPrimary: '#667eea',
    colorBgBase: '#0a0a0a',
    colorBgContainer: '#1a1a1a',
    colorBorder: '#2a2a2a',
    colorText: '#e5e5e5',
    colorTextSecondary: '#a3a3a3',
    borderRadius: 12,
    wireframe: false,
    fontSize: 14,
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  components: {
    Layout: {
      bodyBg: '#0a0a0a',
      headerBg: 'rgba(26, 26, 26, 0.8)',
      siderBg: 'rgba(26, 26, 26, 0.95)',
    },
    Card: {
      colorBgContainer: 'rgba(26, 26, 26, 0.8)',
      colorBorderSecondary: 'rgba(102, 126, 234, 0.2)',
    },
    Input: {
      colorBgContainer: 'rgba(26, 26, 26, 0.8)',
      colorBorder: 'rgba(102, 126, 234, 0.3)',
      colorBorderHover: 'rgba(102, 126, 234, 0.6)',
      colorBorderFocus: '#667eea',
    },
    Button: {
      colorPrimary: '#667eea',
      colorPrimaryHover: '#764ba2',
      colorPrimaryActive: '#5a67d8',
    },
    Message: {
      colorBgElevated: 'rgba(26, 26, 26, 0.95)',
      colorText: '#e5e5e5',
    },
  },
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider 
      theme={antdTheme} 
      locale={zhCN}
      wave={{ disabled: false }}
    >
      <App />
    </ConfigProvider>
  </React.StrictMode>,
)
