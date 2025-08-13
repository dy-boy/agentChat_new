import axios from 'axios'

// API 基础配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('❌ API Request Error:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error('❌ API Response Error:', error.response?.status, error.message)
    return Promise.reject(error)
  }
)

// 类型定义
export interface ChatRequest {
  message: string
  system_message?: string
}

export interface ChatResponse {
  response: string
}

export interface HealthResponse {
  status: string
  model: string
  base_url: string
  test_response?: string
  timestamp: string
}

export interface StatsResponse {
  agent_count: number
  model: string
  base_url: string
}

export interface StreamChunk {
  type: 'content' | 'end' | 'error'
  content: string
  timestamp: string
}

// API 方法
export const checkBackendHealth = async (): Promise<HealthResponse> => {
  const response = await apiClient.get<HealthResponse>('/health')
  return response.data
}

export const getStats = async (): Promise<StatsResponse> => {
  const response = await apiClient.get<StatsResponse>('/stats')
  return response.data
}

export const sendChatMessage = async (request: ChatRequest): Promise<ChatResponse> => {
  const response = await apiClient.post<ChatResponse>('/chat', request)
  return response.data
}

// 流式聊天 - 使用 EventSource 的替代方案
export const sendStreamChatMessage = async (
  request: ChatRequest,
  onChunk: (chunk: StreamChunk) => void,
  onError: (error: Error) => void,
  onComplete: () => void
): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error('Failed to get response reader')
    }

    const decoder = new TextDecoder()
    let buffer = ''

    try {
      while (true) {
        const { done, value } = await reader.read()
        
        if (done) {
          break
        }

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        
        // 保留最后一行（可能不完整）
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              onChunk(data)
              
              if (data.type === 'end') {
                onComplete()
                return
              } else if (data.type === 'error') {
                onError(new Error(data.content))
                return
              }
            } catch (parseError) {
              console.warn('Failed to parse SSE data:', line, parseError)
            }
          }
        }
      }
    } finally {
      reader.releaseLock()
    }

    onComplete()
  } catch (error) {
    console.error('Stream chat error:', error)
    onError(error instanceof Error ? error : new Error('Unknown error'))
  }
}

// 使用 Ant Design X Stream 组件的适配器
export class AutoGenStreamAdapter {
  private request: ChatRequest
  private onChunk: (chunk: StreamChunk) => void
  private onError: (error: Error) => void
  private onComplete: () => void

  constructor(
    request: ChatRequest,
    onChunk: (chunk: StreamChunk) => void,
    onError: (error: Error) => void,
    onComplete: () => void
  ) {
    this.request = request
    this.onChunk = onChunk
    this.onError = onError
    this.onComplete = onComplete
  }

  async start() {
    return sendStreamChatMessage(
      this.request,
      this.onChunk,
      this.onError,
      this.onComplete
    )
  }

  // 兼容 Ant Design X Stream 接口
  async *stream() {
    let chunks: StreamChunk[] = []
    let completed = false
    let error: Error | null = null

    const promise = sendStreamChatMessage(
      this.request,
      (chunk) => {
        chunks.push(chunk)
      },
      (err) => {
        error = err
        completed = true
      },
      () => {
        completed = true
      }
    )

    // 轮询检查新的 chunks
    while (!completed && !error) {
      if (chunks.length > 0) {
        const chunk = chunks.shift()!
        yield chunk
      } else {
        // 短暂等待
        await new Promise(resolve => setTimeout(resolve, 10))
      }
    }

    // 处理剩余的 chunks
    while (chunks.length > 0) {
      yield chunks.shift()!
    }

    if (error) {
      throw error
    }

    await promise
  }
}

// 导出默认配置
export { API_BASE_URL, apiClient }
