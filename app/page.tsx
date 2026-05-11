'use client'

import { useState, useRef, useCallback } from 'react'

interface GenerationResult {
  id: string
  content: string
  createdAt: Date
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '40px 20px',
  } as const,
  containerMobile: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px 12px',
  } as const,
  content: {
    maxWidth: '800px',
    margin: '0 auto',
  } as const,
  title: {
    color: 'white',
    textAlign: 'center' as const,
    fontSize: '2.5rem',
    marginBottom: '10px',
    textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
  } as const,
  titleMobile: {
    color: 'white',
    textAlign: 'center' as const,
    fontSize: '1.8rem',
    marginBottom: '8px',
    textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
  } as const,
  subtitle: {
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center' as const,
    marginBottom: '30px',
    fontSize: '1.1rem',
  } as const,
  subtitleMobile: {
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center' as const,
    marginBottom: '20px',
    fontSize: '0.95rem',
  } as const,
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '30px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
  } as const,
  cardMobile: {
    background: 'white',
    borderRadius: '12px',
    padding: '20px 16px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
  } as const,
  textarea: {
    width: '100%',
    height: '120px',
    padding: '16px',
    fontSize: '16px',
    border: '2px solid #e8e8e8',
    borderRadius: '12px',
    resize: 'none' as const,
    fontFamily: 'inherit',
    boxSizing: 'border-box' as const,
    outline: 'none',
    transition: 'border-color 0.2s',
    marginBottom: '16px',
  } as const,
  textareaMobile: {
    width: '100%',
    height: '100px',
    padding: '14px',
    fontSize: '16px',
    border: '2px solid #e8e8e8',
    borderRadius: '10px',
    resize: 'none' as const,
    fontFamily: 'inherit',
    boxSizing: 'border-box' as const,
    outline: 'none',
    transition: 'border-color 0.2s',
    marginBottom: '14px',
  } as const,
  buttonPrimary: {
    padding: '14px 40px',
    fontSize: '16px',
    fontWeight: 600,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
  } as const,
  buttonPrimaryMobile: {
    padding: '14px 32px',
    fontSize: '15px',
    fontWeight: 600,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
  } as const,
  buttonStop: {
    padding: '14px 40px',
    fontSize: '16px',
    fontWeight: 600,
    background: '#ff6b6b',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  } as const,
  buttonStopMobile: {
    padding: '14px 32px',
    fontSize: '15px',
    fontWeight: 600,
    background: '#ff6b6b',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  } as const,
  buttonDisabled: {
    padding: '14px 40px',
    fontSize: '16px',
    fontWeight: 600,
    background: '#ccc',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'not-allowed',
  } as const,
  buttonDisabledMobile: {
    padding: '14px 32px',
    fontSize: '15px',
    fontWeight: 600,
    background: '#ccc',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    cursor: 'not-allowed',
  } as const,
  resultsContainer: {
    marginTop: '30px',
  } as const,
  resultsContainerMobile: {
    marginTop: '20px',
  } as const,
  resultsTitle: {
    color: 'white',
    marginBottom: '20px',
    fontSize: '1.5rem',
  } as const,
  resultsTitleMobile: {
    color: 'white',
    marginBottom: '16px',
    fontSize: '1.25rem',
  } as const,
  resultCard: {
    background: 'white',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '16px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
    animation: 'fadeIn 0.3s ease-out',
  } as const,
  resultCardMobile: {
    background: 'white',
    borderRadius: '12px',
    padding: '18px 14px',
    marginBottom: '14px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
    animation: 'fadeIn 0.3s ease-out',
  } as const,
  errorBox: {
    padding: '12px 16px',
    background: '#fee',
    color: '#c33',
    borderRadius: '8px',
    marginBottom: '16px',
    fontSize: '14px',
  } as const,
  errorBoxMobile: {
    padding: '10px 14px',
    background: '#fee',
    color: '#c33',
    borderRadius: '8px',
    marginBottom: '14px',
    fontSize: '13px',
  } as const,
  buttonAction: {
    padding: '6px 14px',
    fontSize: '13px',
    background: '#f0f0f0',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background 0.2s',
  } as const,
  buttonActionMobile: {
    padding: '8px 12px',
    fontSize: '13px',
    background: '#f0f0f0',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background 0.2s',
  } as const,
  resultContent: {
    lineHeight: '1.8',
    color: '#333',
    fontSize: '15px',
    whiteSpace: 'pre-wrap' as const,
  } as const,
  resultContentMobile: {
    lineHeight: '1.7',
    color: '#333',
    fontSize: '14px',
    whiteSpace: 'pre-wrap' as const,
  } as const,
}

function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false
  return window.innerWidth <= 768
}

export default function Home() {
  const [isMobile, setIsMobile] = useState(false)
  const [input, setInput] = useState('')
  const [results, setResults] = useState<GenerationResult[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const mountedRef = useRef(false)
  useState(() => {
    if (!mountedRef.current) {
      mountedRef.current = true
      if (typeof window !== 'undefined') {
        setIsMobile(window.innerWidth <= 768)
        window.addEventListener('resize', () => {
          setIsMobile(window.innerWidth <= 768)
        })
      }
    }
  })

  const generateCopy = useCallback(async () => {
    if (!input.trim()) {
      setError('请输入产品描述或想法')
      return
    }

    setIsGenerating(true)
    setError(null)
    abortControllerRef.current = new AbortController()

    const newResult: GenerationResult = {
      id: Date.now().toString(),
      content: '',
      createdAt: new Date()
    }

    setResults(prev => [newResult, ...prev])

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: input }),
        signal: abortControllerRef.current.signal
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`请求失败: ${response.status} - ${errorText}`)
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error('无法读取响应流')
      }

      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()

        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') {
              setIsGenerating(false)
              return
            }
            try {
              const parsed = JSON.parse(data)
              if (parsed.content) {
                setResults(prev => {
                  const updated = [...prev]
                  if (updated[0]) {
                    updated[0] = {
                      ...updated[0],
                      content: updated[0].content + parsed.content
                    }
                  }
                  return updated
                })
              }
            } catch (e) {
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setError('请求已取消')
      } else if (err.name === 'TypeError' && err.message?.includes('Failed to fetch')) {
        setError('网络连接失败！请检查网络或稍后重试')
      } else {
        setError(err.message || '生成失败，请重试')
      }
      setResults(prev => prev.filter(r => r.id !== newResult.id))
    } finally {
      setIsGenerating(false)
    }
  }, [input])

  const stopGeneration = () => {
    abortControllerRef.current?.abort()
    setIsGenerating(false)
  }

  const copyToClipboard = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      alert('已复制到剪贴板')
    } catch {
      alert('复制失败')
    }
  }

  const regenerate = (result: GenerationResult) => {
    setInput(result.content)
    generateCopy()
  }

  const s = isMobile ? {
    container: styles.containerMobile,
    title: styles.titleMobile,
    subtitle: styles.subtitleMobile,
    card: styles.cardMobile,
    textarea: styles.textareaMobile,
    buttonPrimary: styles.buttonPrimaryMobile,
    buttonStop: styles.buttonStopMobile,
    buttonDisabled: styles.buttonDisabledMobile,
    resultsContainer: styles.resultsContainerMobile,
    resultsTitle: styles.resultsTitleMobile,
    resultCard: styles.resultCardMobile,
    errorBox: styles.errorBoxMobile,
    buttonAction: styles.buttonActionMobile,
    resultContent: styles.resultContentMobile,
  } : {
    container: styles.container,
    title: styles.title,
    subtitle: styles.subtitle,
    card: styles.card,
    textarea: styles.textarea,
    buttonPrimary: styles.buttonPrimary,
    buttonStop: styles.buttonStop,
    buttonDisabled: styles.buttonDisabled,
    resultsContainer: styles.resultsContainer,
    resultsTitle: styles.resultsTitle,
    resultCard: styles.resultCard,
    errorBox: styles.errorBox,
    buttonAction: styles.buttonAction,
    resultContent: styles.resultContent,
  }

  return (
    <div style={s.container}>
      <div style={styles.content}>
        <h1 style={s.title}>
          ✨ AI 文案助手
        </h1>

        <p style={s.subtitle}>
          输入产品描述或想法，AI 为你生成吸引人的营销文案
        </p>

        <div style={s.card}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="例如：一款适合学生党的平价蓝牙耳机..."
            disabled={isGenerating}
            style={{
              ...s.textarea,
              borderColor: '#e8e8e8',
            }}
            onFocus={(e) => e.target.style.borderColor = '#667eea'}
            onBlur={(e) => e.target.style.borderColor = '#e8e8e8'}
          />

          {error && (
            <div style={s.errorBox}>
              {error}
            </div>
          )}

          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            {!isGenerating ? (
              <button
                onClick={generateCopy}
                style={s.buttonPrimary}
              >
                🚀 生成文案
              </button>
            ) : (
              <button
                onClick={stopGeneration}
                style={s.buttonStop}
              >
                ⏹ 停止生成
              </button>
            )}
          </div>
        </div>

        {results.length > 0 && (
          <div style={s.resultsContainer}>
            <h2 style={s.resultsTitle}>
              📝 生成结果
            </h2>
            {results.map((result) => (
              <div key={result.id} style={s.resultCard}>
                <div style={s.resultContent}>
                  {result.content}
                </div>
                <div style={{
                  marginTop: '16px',
                  display: 'flex',
                  gap: '10px',
                  flexWrap: 'wrap'
                }}>
                  <button
                    onClick={() => copyToClipboard(result.content)}
                    style={s.buttonAction}
                  >
                    📋 复制
                  </button>
                  <button
                    onClick={() => regenerate(result)}
                    style={s.buttonAction}
                  >
                    🔄 重新生成
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
