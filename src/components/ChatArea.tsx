import React, { useState, useRef, useEffect } from 'react'
import { Button, Input, Space, Typography, Card, message, Tooltip } from 'antd'
import {
  SendOutlined,
  MenuUnfoldOutlined,
  ClearOutlined,
  SettingOutlined
} from '@ant-design/icons'
import {
  Sparkles,
  Code,
  GraduationCap,
  Calendar
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useChatStore } from '../store/chatStore'
import MessageList from './MessageList'
import StreamingMessage from './StreamingMessage'
import { sendStreamChatMessage } from '../services/api'

const { TextArea } = Input
const { Title, Text } = Typography

interface ChatAreaProps {
  sidebarCollapsed: boolean
  onToggleSidebar: () => void
}

const ChatArea: React.FC<ChatAreaProps> = ({ sidebarCollapsed, onToggleSidebar }) => {
  const [inputValue, setInputValue] = useState('')
  const [isComposing, setIsComposing] = useState(false)
  const inputRef = useRef<any>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const {
    currentMessage,
    systemMessage,
    isStreaming,
    getCurrentSession,
    addMessage,
    updateMessage,
    markMessageComplete,
    setStreamingStatus,
    clearCurrentSession,
    createNewSession,
  } = useChatStore()

  const currentSession = getCurrentSession()

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [currentSession?.messages])

  // 发送消息
  const handleSendMessage = async () => {
    const message = inputValue.trim()
    if (!message || isStreaming) return

    // 添加用户消息
    addMessage({
      content: message,
      role: 'user',
    })

    // 清空输入
    setInputValue('')
    setStreamingStatus(true)

    // 添加助手消息占位符
    const assistantMessageId = Date.now().toString()
    addMessage({
      content: '',
      role: 'assistant',
      isStreaming: true,
    })

    try {
      let streamContent = ''
      
      await sendStreamChatMessage(
        {
          message,
          system_message: systemMessage,
        },
        (chunk) => {
          if (chunk.type === 'content') {
            streamContent += chunk.content
            // 更新最后一条助手消息
            const session = getCurrentSession()
            if (session && session.messages.length > 0) {
              const lastMessage = session.messages[session.messages.length - 1]
              if (lastMessage.role === 'assistant') {
                updateMessage(lastMessage.id, streamContent)
              }
            }
          }
        },
        (error) => {
          console.error('Stream error:', error)
          message.error('发送消息失败: ' + error.message)
          setStreamingStatus(false)
        },
        () => {
          // 标记消息完成
          const session = getCurrentSession()
          if (session && session.messages.length > 0) {
            const lastMessage = session.messages[session.messages.length - 1]
            if (lastMessage.role === 'assistant') {
              markMessageComplete(lastMessage.id)
            }
          }
          setStreamingStatus(false)
        }
      )
    } catch (error) {
      console.error('Send message error:', error)
      message.error('发送消息失败')
      setStreamingStatus(false)
    }
  }

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // 建议消息
  const suggestions = [
    {
      icon: <Code className="w-4 h-4" />,
      text: '帮我写一个Python函数',
      content: '请帮我写一个Python函数，用于计算斐波那契数列的第n项'
    },
    {
      icon: <GraduationCap className="w-4 h-4" />,
      text: '学习指导',
      content: '请解释一下机器学习中的监督学习和无监督学习的区别'
    },
    {
      icon: <Calendar className="w-4 h-4" />,
      text: '日程规划',
      content: '帮我制定一个高效的一天工作计划，包括学习和休息时间'
    },
  ]

  const handleSuggestionClick = (content: string) => {
    setInputValue(content)
    inputRef.current?.focus()
  }

  const handleClearChat = () => {
    clearCurrentSession()
  }

  const handleNewChat = () => {
    createNewSession()
  }

  return (
    <div className="h-full flex flex-col bg-transparent">
      {/* 头部工具栏 */}
      <motion.div 
        className="flex items-center justify-between p-4 border-b border-primary-500/20 glass-effect"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center space-x-4">
          {sidebarCollapsed && (
            <Tooltip title="展开侧边栏">
              <Button
                type="text"
                icon={<MenuUnfoldOutlined />}
                onClick={onToggleSidebar}
                className="text-gray-400 hover:text-primary-500"
              />
            </Tooltip>
          )}
          
          <div>
            <Title level={3} className="!mb-0 gradient-text">
              AutoGen 智能助手
            </Title>
            <Text className="text-sm text-gray-400">
              基于 AutoGen 0.5.7 的智能对话系统
            </Text>
          </div>
        </div>

        <Space>
          <Tooltip title="清空对话">
            <Button
              type="text"
              icon={<ClearOutlined />}
              onClick={handleClearChat}
              className="text-gray-400 hover:text-yellow-500"
            />
          </Tooltip>
          <Tooltip title="设置">
            <Button
              type="text"
              icon={<SettingOutlined />}
              className="text-gray-400 hover:text-primary-500"
            />
          </Tooltip>
        </Space>
      </motion.div>

      {/* 消息区域 */}
      <div className="flex-1 overflow-hidden relative">
        {currentSession?.messages.length === 0 ? (
          // 欢迎界面
          <motion.div 
            className="h-full flex flex-col items-center justify-center p-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-center mb-8">
              <motion.div
                className="inline-block mb-6"
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ 
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <Sparkles className="text-6xl text-primary-500" />
              </motion.div>
              
              <Title level={2} className="gradient-text mb-4">
                欢迎使用 AutoGen Chat
              </Title>
              <Text className="text-lg text-gray-400 max-w-md">
                我是您的智能助手，可以帮助您解答问题、提供建议和进行对话。
              </Text>
            </div>

            {/* 建议卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl w-full">
              {suggestions.map((suggestion, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Card
                    className="glass-effect cursor-pointer neon-glow-hover h-full"
                    onClick={() => handleSuggestionClick(suggestion.content)}
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="text-primary-500">
                        {suggestion.icon}
                      </div>
                      <Text className="font-medium text-gray-200">
                        {suggestion.text}
                      </Text>
                    </div>
                    <Text className="text-sm text-gray-400">
                      {suggestion.content}
                    </Text>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          // 消息列表
          <div className="h-full overflow-y-auto custom-scrollbar p-4">
            <MessageList messages={currentSession.messages} />
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* 输入区域 */}
      <motion.div 
        className="p-4 border-t border-primary-500/20 glass-effect"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex space-x-3">
            <div className="flex-1">
              <TextArea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onCompositionStart={() => setIsComposing(true)}
                onCompositionEnd={() => setIsComposing(false)}
                placeholder="输入您的消息... (Enter 发送，Shift + Enter 换行)"
                autoSize={{ minRows: 1, maxRows: 4 }}
                className="glass-effect border-primary-500/30 focus:border-primary-500 focus:neon-glow"
                disabled={isStreaming}
              />
            </div>
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isStreaming}
              loading={isStreaming}
              className="h-auto px-6 neon-glow-hover"
              size="large"
            >
              发送
            </Button>
          </div>
          
          <div className="flex justify-between items-center mt-2">
            <Text className="text-xs text-gray-500">
              按 Enter 发送，Shift + Enter 换行
            </Text>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-yellow-400 animate-pulse' : 'bg-green-400'}`} />
              <Text className="text-xs text-gray-500">
                {isStreaming ? 'AI 正在思考...' : '就绪'}
              </Text>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default ChatArea
