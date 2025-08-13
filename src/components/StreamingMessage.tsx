import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import remarkGfm from 'remark-gfm'
import { Typography } from 'antd'

const { Text } = Typography

interface StreamingMessageProps {
  content: string
}

const StreamingMessage: React.FC<StreamingMessageProps> = ({ content }) => {
  const [displayContent, setDisplayContent] = useState('')
  const [showCursor, setShowCursor] = useState(true)

  // 打字机效果
  useEffect(() => {
    if (content.length === 0) {
      setDisplayContent('')
      return
    }

    // 如果内容没有变化，不需要重新打字
    if (content === displayContent) {
      return
    }

    // 直接显示内容（因为是流式接收，不需要打字机效果）
    setDisplayContent(content)
  }, [content])

  // 光标闪烁效果
  useEffect(() => {
    const interval = setInterval(() => {
      setShowCursor(prev => !prev)
    }, 500)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative">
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
          {displayContent}
        </ReactMarkdown>
      </div>
      
      {/* 流式输入光标 */}
      <motion.span
        className={`inline-block w-2 h-5 bg-primary-500 ml-1 ${showCursor ? 'opacity-100' : 'opacity-0'}`}
        animate={{ opacity: showCursor ? 1 : 0 }}
        transition={{ duration: 0.1 }}
      />
      
      {/* 思考动画 */}
      {displayContent.length === 0 && (
        <div className="flex items-center space-x-2 text-gray-400">
          <div className="loading-dots">
            <div></div>
            <div></div>
            <div></div>
          </div>
          <span className="text-sm">AI 正在思考...</span>
        </div>
      )}
    </div>
  )
}

export default StreamingMessage
