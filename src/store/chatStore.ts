import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
  isStreaming?: boolean
  isComplete?: boolean
}

export interface ChatSession {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}

interface ChatState {
  // 连接状态
  isConnected: boolean
  isStreaming: boolean
  
  // 聊天会话
  sessions: ChatSession[]
  currentSessionId: string | null
  
  // 当前消息
  currentMessage: string
  systemMessage: string
  
  // UI 状态
  sidebarCollapsed: boolean
  
  // Actions
  setConnectionStatus: (connected: boolean) => void
  setStreamingStatus: (streaming: boolean) => void
  
  // 会话管理
  createNewSession: () => string
  switchSession: (sessionId: string) => void
  deleteSession: (sessionId: string) => void
  updateSessionTitle: (sessionId: string, title: string) => void
  
  // 消息管理
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void
  updateMessage: (messageId: string, content: string) => void
  markMessageComplete: (messageId: string) => void
  clearCurrentSession: () => void
  
  // 输入管理
  setCurrentMessage: (message: string) => void
  setSystemMessage: (message: string) => void
  
  // UI 控制
  setSidebarCollapsed: (collapsed: boolean) => void
  
  // 获取当前会话
  getCurrentSession: () => ChatSession | null
}

const generateId = () => Math.random().toString(36).substr(2, 9)

const createDefaultSession = (): ChatSession => ({
  id: generateId(),
  title: '新对话',
  messages: [],
  createdAt: new Date(),
  updatedAt: new Date(),
})

export const useChatStore = create<ChatState>()(
  devtools(
    (set, get) => ({
      // 初始状态
      isConnected: false,
      isStreaming: false,
      sessions: [createDefaultSession()],
      currentSessionId: null,
      currentMessage: '',
      systemMessage: '你是一个智能助手，能够帮助用户解答各种问题。请用中文回答，回答要详细且有帮助。',
      sidebarCollapsed: false,

      // 连接状态管理
      setConnectionStatus: (connected) => set({ isConnected: connected }),
      setStreamingStatus: (streaming) => set({ isStreaming: streaming }),

      // 会话管理
      createNewSession: () => {
        const newSession = createDefaultSession()
        set((state) => ({
          sessions: [newSession, ...state.sessions],
          currentSessionId: newSession.id,
        }))
        return newSession.id
      },

      switchSession: (sessionId) => set({ currentSessionId: sessionId }),

      deleteSession: (sessionId) => {
        set((state) => {
          const newSessions = state.sessions.filter(s => s.id !== sessionId)
          const newCurrentId = state.currentSessionId === sessionId 
            ? (newSessions[0]?.id || null)
            : state.currentSessionId
          
          return {
            sessions: newSessions.length > 0 ? newSessions : [createDefaultSession()],
            currentSessionId: newCurrentId,
          }
        })
      },

      updateSessionTitle: (sessionId, title) => {
        set((state) => ({
          sessions: state.sessions.map(session =>
            session.id === sessionId
              ? { ...session, title, updatedAt: new Date() }
              : session
          ),
        }))
      },

      // 消息管理
      addMessage: (messageData) => {
        const message: Message = {
          ...messageData,
          id: generateId(),
          timestamp: new Date(),
        }

        set((state) => {
          const currentSessionId = state.currentSessionId || state.sessions[0]?.id
          if (!currentSessionId) return state

          const updatedSessions = state.sessions.map(session => {
            if (session.id === currentSessionId) {
              const updatedSession = {
                ...session,
                messages: [...session.messages, message],
                updatedAt: new Date(),
              }

              // 自动更新会话标题（使用第一条用户消息）
              if (message.role === 'user' && session.messages.length === 0) {
                updatedSession.title = message.content.slice(0, 30) + (message.content.length > 30 ? '...' : '')
              }

              return updatedSession
            }
            return session
          })

          return {
            sessions: updatedSessions,
            currentSessionId,
          }
        })
      },

      updateMessage: (messageId, content) => {
        set((state) => ({
          sessions: state.sessions.map(session => ({
            ...session,
            messages: session.messages.map(msg =>
              msg.id === messageId
                ? { ...msg, content, isStreaming: true }
                : msg
            ),
            updatedAt: new Date(),
          })),
        }))
      },

      markMessageComplete: (messageId) => {
        set((state) => ({
          sessions: state.sessions.map(session => ({
            ...session,
            messages: session.messages.map(msg =>
              msg.id === messageId
                ? { ...msg, isStreaming: false, isComplete: true }
                : msg
            ),
            updatedAt: new Date(),
          })),
        }))
      },

      clearCurrentSession: () => {
        set((state) => {
          const currentSessionId = state.currentSessionId || state.sessions[0]?.id
          if (!currentSessionId) return state

          return {
            sessions: state.sessions.map(session =>
              session.id === currentSessionId
                ? { ...session, messages: [], updatedAt: new Date() }
                : session
            ),
          }
        })
      },

      // 输入管理
      setCurrentMessage: (message) => set({ currentMessage: message }),
      setSystemMessage: (message) => set({ systemMessage: message }),

      // UI 控制
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

      // 获取当前会话
      getCurrentSession: () => {
        const state = get()
        const currentId = state.currentSessionId || state.sessions[0]?.id
        return state.sessions.find(s => s.id === currentId) || null
      },
    }),
    {
      name: 'autogen-chat-store',
    }
  )
)
