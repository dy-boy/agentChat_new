import React, { useState, useEffect } from 'react'
import { Layout, message } from 'antd'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from './components/Sidebar'
import ChatArea from './components/ChatArea'
import LoadingOverlay from './components/LoadingOverlay'
import { useChatStore } from './store/chatStore'
import { checkBackendHealth } from './services/api'

const { Sider, Content } = Layout

const App: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false)
  const [loading, setLoading] = useState(true)
  const { isConnected, setConnectionStatus } = useChatStore()

  // 检查后端连接状态
  useEffect(() => {
    const checkConnection = async () => {
      try {
        setLoading(true)
        const health = await checkBackendHealth()
        setConnectionStatus(true)
        message.success(`🎉 连接成功！模型: ${health.model}`)
      } catch (error) {
        setConnectionStatus(false)
        message.error('❌ 后端连接失败，请检查服务是否启动')
        console.error('Backend connection failed:', error)
      } finally {
        setLoading(false)
      }
    }

    checkConnection()

    // 定期检查连接状态
    const interval = setInterval(checkConnection, 30000)
    return () => clearInterval(interval)
  }, [setConnectionStatus])

  if (loading) {
    return <LoadingOverlay />
  }

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-dark-bg via-dark-surface to-dark-bg">
      {/* 背景网格效果 */}
      <div className="absolute inset-0 cyber-grid opacity-30" />
      
      {/* 背景粒子效果 */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 50 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary-500 rounded-full opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0.2, 0.8, 0.2],
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      <Layout className="h-full bg-transparent relative z-10">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              <Sider
                width={320}
                className="glass-effect border-r border-primary-500/20"
                theme="dark"
                collapsible
                collapsed={false}
                onCollapse={setCollapsed}
                trigger={null}
              >
                <Sidebar onCollapse={() => setCollapsed(!collapsed)} />
              </Sider>
            </motion.div>
          )}
        </AnimatePresence>

        <Layout className="bg-transparent">
          <Content className="flex flex-col h-full overflow-hidden">
            <ChatArea 
              sidebarCollapsed={collapsed}
              onToggleSidebar={() => setCollapsed(!collapsed)}
            />
          </Content>
        </Layout>
      </Layout>

      {/* 连接状态指示器 */}
      <motion.div
        className={`fixed bottom-4 right-4 px-4 py-2 rounded-full text-sm font-medium z-50 ${
          isConnected 
            ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
            : 'bg-red-500/20 text-red-400 border border-red-500/30'
        }`}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 20 }}
      >
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
          <span>{isConnected ? '已连接' : '连接断开'}</span>
        </div>
      </motion.div>
    </div>
  )
}

export default App
