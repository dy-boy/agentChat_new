import React from 'react'
import { motion } from 'framer-motion'
import { Typography, Spin } from 'antd'
import { RobotOutlined } from '@ant-design/icons'

const { Title, Text } = Typography

const LoadingOverlay: React.FC = () => {
  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-dark-bg via-dark-surface to-dark-bg">
      {/* 背景网格效果 */}
      <div className="absolute inset-0 cyber-grid opacity-20" />
      
      {/* 背景粒子效果 */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 30 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary-500 rounded-full opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: Math.random() * 8 + 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      <motion.div
        className="text-center z-10"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
      >
        {/* 主图标 */}
        <motion.div
          className="mb-8 relative"
          animate={{ 
            rotate: [0, 360],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            rotate: { duration: 8, repeat: Infinity, ease: "linear" },
            scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
          }}
        >
          <div className="relative inline-block">
            <RobotOutlined className="text-8xl text-primary-500" />
            
            {/* 脉冲环 */}
            <motion.div
              className="absolute inset-0 border-2 border-primary-500 rounded-full"
              animate={{ 
                scale: [1, 2, 1],
                opacity: [0.8, 0, 0.8]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeOut"
              }}
            />
            
            {/* 第二个脉冲环 */}
            <motion.div
              className="absolute inset-0 border-2 border-primary-400 rounded-full"
              animate={{ 
                scale: [1, 2.5, 1],
                opacity: [0.6, 0, 0.6]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeOut",
                delay: 0.5
              }}
            />
          </div>
        </motion.div>

        {/* 标题 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <Title level={1} className="gradient-text mb-4 font-cyber">
            AutoGen Chat
          </Title>
          <Text className="text-xl text-gray-400 mb-8">
            智能对话助手正在启动...
          </Text>
        </motion.div>

        {/* 加载指示器 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mb-8"
        >
          <Spin 
            size="large" 
            className="text-primary-500"
          />
        </motion.div>

        {/* 加载状态文字 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="space-y-2"
        >
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Text className="text-gray-500">
              正在连接 AutoGen 服务...
            </Text>
          </motion.div>
          
          <motion.div
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
          >
            <Text className="text-sm text-gray-600">
              基于 AutoGen 0.5.7 | DeepSeek-R1 模型
            </Text>
          </motion.div>
        </motion.div>

        {/* 底部装饰 */}
        <motion.div
          className="mt-12 flex justify-center space-x-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.2 }}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-primary-500 rounded-full"
              animate={{ 
                scale: [0.8, 1.2, 0.8],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ 
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2
              }}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}

export default LoadingOverlay
