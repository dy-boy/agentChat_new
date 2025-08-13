import React from 'react'
import { Button, List, Typography, Space, Tooltip, Popconfirm } from 'antd'
import {
  PlusOutlined,
  MessageOutlined,
  DeleteOutlined,
  EditOutlined,
  RobotOutlined,
  MenuFoldOutlined
} from '@ant-design/icons'
import { Brain } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useChatStore } from '../store/chatStore'
import dayjs from 'dayjs'

const { Text, Title } = Typography

interface SidebarProps {
  onCollapse: () => void
}

const Sidebar: React.FC<SidebarProps> = ({ onCollapse }) => {
  const {
    sessions,
    currentSessionId,
    createNewSession,
    switchSession,
    deleteSession,
    getCurrentSession,
  } = useChatStore()

  const handleNewChat = () => {
    createNewSession()
  }

  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    deleteSession(sessionId)
  }

  const currentSession = getCurrentSession()

  return (
    <div className="h-full flex flex-col bg-transparent">
      {/* 头部 */}
      <div className="p-6 border-b border-primary-500/20">
        <div className="flex items-center justify-between mb-4">
          <motion.div 
            className="flex items-center space-x-3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="relative">
              <RobotOutlined className="text-2xl text-primary-500" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full pulse-ring" />
            </div>
            <div>
              <Title level={4} className="!mb-0 gradient-text font-cyber">
                AutoGen
              </Title>
              <Text className="text-xs text-gray-400">智能对话助手</Text>
            </div>
          </motion.div>
          
          <Tooltip title="收起侧边栏">
            <Button
              type="text"
              icon={<MenuFoldOutlined />}
              onClick={onCollapse}
              className="text-gray-400 hover:text-primary-500"
            />
          </Tooltip>
        </div>

        {/* 新建对话按钮 */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleNewChat}
            className="w-full h-12 rounded-xl font-medium neon-glow-hover"
            size="large"
          >
            新建对话
          </Button>
        </motion.div>
      </div>

      {/* 对话历史 */}
      <div className="flex-1 overflow-hidden">
        <div className="p-4">
          <Text className="text-sm text-gray-400 font-medium">对话历史</Text>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar px-2">
          <AnimatePresence>
            {sessions.map((session, index) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="mb-2"
              >
                <div
                  className={`
                    group relative p-3 rounded-xl cursor-pointer transition-all duration-300
                    ${currentSessionId === session.id 
                      ? 'bg-primary-500/20 border border-primary-500/40 neon-glow' 
                      : 'hover:bg-white/5 border border-transparent hover:border-white/10'
                    }
                  `}
                  onClick={() => switchSession(session.id)}
                >
                  <div className="flex items-start space-x-3">
                    <MessageOutlined 
                      className={`
                        text-lg mt-1 transition-colors
                        ${currentSessionId === session.id ? 'text-primary-400' : 'text-gray-500'}
                      `} 
                    />
                    <div className="flex-1 min-w-0">
                      <Text 
                        className={`
                          block text-sm font-medium truncate
                          ${currentSessionId === session.id ? 'text-white' : 'text-gray-300'}
                        `}
                      >
                        {session.title}
                      </Text>
                      <Text className="text-xs text-gray-500 mt-1">
                        {dayjs(session.updatedAt).format('MM-DD HH:mm')}
                      </Text>
                      {session.messages.length > 0 && (
                        <Text className="text-xs text-gray-600 mt-1 block truncate">
                          {session.messages.length} 条消息
                        </Text>
                      )}
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Space size={4}>
                      <Tooltip title="删除对话">
                        <Popconfirm
                          title="确定删除这个对话吗？"
                          description="删除后无法恢复"
                          onConfirm={(e) => handleDeleteSession(session.id, e!)}
                          okText="删除"
                          cancelText="取消"
                          okButtonProps={{ danger: true }}
                        >
                          <Button
                            type="text"
                            size="small"
                            icon={<DeleteOutlined />}
                            className="text-gray-500 hover:text-red-400"
                            onClick={(e) => e.stopPropagation()}
                          />
                        </Popconfirm>
                      </Tooltip>
                    </Space>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* 底部信息 */}
      <div className="p-4 border-t border-primary-500/20">
        <div className="glass-effect rounded-xl p-3">
          <div className="flex items-center space-x-2 mb-2">
            <Brain className="text-primary-500" size={16} />
            <Text className="text-sm font-medium text-gray-300">DeepSeek-R1</Text>
          </div>
          <Text className="text-xs text-gray-500">
            当前会话: {currentSession?.messages.length || 0} 条消息
          </Text>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
