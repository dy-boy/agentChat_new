import React from 'react'
import { Avatar, Typography, Space } from 'antd'
import { UserOutlined, RobotOutlined } from '@ant-design/icons'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import remarkGfm from 'remark-gfm'
import { Message } from '../store/chatStore'
import StreamingMessage from './StreamingMessage'
import dayjs from 'dayjs'

const { Text } = Typography

interface MessageListProps {
  messages: Message[]
}

const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  return (
    <div className="space-y-6">
      <AnimatePresence>
        {messages.map((message, index) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ 
              duration: 0.4, 
              delay: index * 0.05,
              type: "spring",
              stiffness: 200,
              damping: 20
            }}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex space-x-3 max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
              {/* 头像 */}
              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <Avatar
                  size={40}
                  className={`
                    flex-shrink-0 border-2 transition-all duration-300
                    ${message.role === 'user' 
                      ? 'bg-gradient-to-br from-primary-500 to-primary-700 border-primary-400' 
                      : 'bg-gradient-to-br from-green-500 to-emerald-600 border-green-400'
                    }
                  `}
                  icon={message.role === 'user' ? <UserOutlined /> : <RobotOutlined />}
                />
              </motion.div>

              {/* 消息内容 */}
              <div className="flex-1 min-w-0">
                <div className={`message-bubble ${message.role}`}>
                  {message.role === 'assistant' && message.isStreaming ? (
                    <StreamingMessage content={message.content} />
                  ) : (
                    <MessageContent content={message.content} role={message.role} />
                  )}
                </div>
                
                {/* 时间戳 */}
                <div className={`mt-2 ${message.role === 'user' ? 'text-right' : 'text-left'}`}>
                  <Text className="text-xs text-gray-500">
                    {dayjs(message.timestamp).format('HH:mm:ss')}
                  </Text>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

// 消息内容组件
interface MessageContentProps {
  content: string
  role: 'user' | 'assistant'
}

const MessageContent: React.FC<MessageContentProps> = ({ content, role }) => {
  if (role === 'user') {
    return (
      <div className="text-white">
        {content.split('\n').map((line, index) => (
          <div key={index}>
            {line}
            {index < content.split('\n').length - 1 && <br />}
          </div>
        ))}
      </div>
    )
  }

  // 助手消息使用 Markdown 渲染
  return (
    <div className="prose prose-invert prose-sm max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // 代码块
          code({ node, inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '')
            const language = match ? match[1] : ''
            
            if (!inline && language) {
              return (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="my-4"
                >
                  <div className="bg-gray-800 rounded-t-lg px-4 py-2 border-b border-gray-700">
                    <Text className="text-xs text-gray-400 font-mono">
                      {language.toUpperCase()}
                    </Text>
                  </div>
                  <SyntaxHighlighter
                    style={oneDark}
                    language={language}
                    PreTag="div"
                    className="!mt-0 !rounded-t-none"
                    customStyle={{
                      margin: 0,
                      borderTopLeftRadius: 0,
                      borderTopRightRadius: 0,
                    }}
                    {...props}
                  >
                    {String(children).replace(/\n$/, '')}
                  </SyntaxHighlighter>
                </motion.div>
              )
            }

            return (
              <code 
                className="bg-gray-700 text-gray-200 px-2 py-1 rounded text-sm font-mono"
                {...props}
              >
                {children}
              </code>
            )
          },
          
          // 段落
          p({ children }) {
            return <p className="mb-3 last:mb-0 leading-relaxed text-gray-200">{children}</p>
          },
          
          // 标题
          h1({ children }) {
            return <h1 className="text-xl font-bold mb-3 text-white border-b border-gray-600 pb-2">{children}</h1>
          },
          h2({ children }) {
            return <h2 className="text-lg font-semibold mb-3 text-white">{children}</h2>
          },
          h3({ children }) {
            return <h3 className="text-base font-medium mb-2 text-white">{children}</h3>
          },
          
          // 列表
          ul({ children }) {
            return <ul className="mb-3 pl-6 space-y-1">{children}</ul>
          },
          ol({ children }) {
            return <ol className="mb-3 pl-6 space-y-1">{children}</ol>
          },
          li({ children }) {
            return <li className="text-gray-200">{children}</li>
          },
          
          // 引用
          blockquote({ children }) {
            return (
              <blockquote className="border-l-4 border-primary-500 pl-4 py-2 my-3 bg-gray-800/50 rounded-r">
                <div className="text-gray-300 italic">{children}</div>
              </blockquote>
            )
          },
          
          // 链接
          a({ href, children }) {
            return (
              <a 
                href={href} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary-400 hover:text-primary-300 underline transition-colors"
              >
                {children}
              </a>
            )
          },
          
          // 表格
          table({ children }) {
            return (
              <div className="overflow-x-auto my-4">
                <table className="min-w-full border border-gray-600 rounded-lg overflow-hidden">
                  {children}
                </table>
              </div>
            )
          },
          th({ children }) {
            return (
              <th className="bg-gray-700 text-white px-4 py-2 text-left font-medium border-b border-gray-600">
                {children}
              </th>
            )
          },
          td({ children }) {
            return (
              <td className="bg-gray-800/50 text-gray-200 px-4 py-2 border-b border-gray-700 last:border-b-0">
                {children}
              </td>
            )
          },
          
          // 水平线
          hr() {
            return <hr className="my-4 border-gray-600" />
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

export default MessageList
