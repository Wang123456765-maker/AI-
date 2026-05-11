/**
 * @file route.ts
 * @description AI 文案生成 API 路由
 *
 * 功能说明：
 * - 接收用户输入的产品描述或想法
 * - 调用 DeepSeek API 生成营销文案
 * - 使用流式响应（Server-Sent Events）返回数据
 *
 * 技术要点：
 * - Next.js App Router 的 Route Handlers
 * - fetch API 调用第三方 AI 服务
 * - ReadableStream 处理流式响应
 * - SSE (Server-Sent Events) 协议实现
 */

import { NextRequest, NextResponse } from 'next/server'

/**
 * DeepSeek API 端点
 * @description DeepSeek Chat API 的标准地址
 * @see https://platform.deepseek.com/docs/api-endpoint
 */
const DEEPSEEK_API_URL = 'https://api.deepseek.com/chat/completions'

/**
 * 从环境变量获取 API 密钥
 * @description
 * - 在生产环境中应使用 .env.local 存储敏感信息
 * - API 密钥绝对不能硬编码或暴露在客户端代码中
 * - 部署到 Vercel 时应在 Vercel Dashboard 中配置环境变量
 */
const API_KEY = process.env.DEEPSEEK_API_KEY

/**
 * POST 请求处理器
 * @description 处理客户端的文案生成请求
 *
 * @param request - Next.js 传入的请求对象，包含用户的提示词
 * @returns 返回流式响应 (text/event-stream)
 *
 * @throws {400} - 请求参数无效（缺少 prompt）
 * @throws {500} - API 密钥未配置或服务器内部错误
 *
 * @remarks
 * - 使用流式响应需要在响应头中指定 Content-Type: text/event-stream
 * - 每个数据块以 "data: " 开头，以 "\n\n" 结尾
 * - 发送 "[DONE]" 表示流式传输完成
 */
export async function POST(request: NextRequest) {
  try {
    // ==================== 请求参数解析 ====================
    /**
     * 从请求体中提取 prompt（用户输入的产品描述）
     * NextRequest.json() 是异步方法，返回解析后的 JSON 对象
     */
    const { prompt } = await request.json()

    // ==================== 参数验证 ====================
    /**
     * 验证 prompt 的有效性
     * - 必须存在
     * - 必须是字符串类型
     * - 空字符串或只包含空白字符视为无效
     */
    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: '无效的提示词' },
        { status: 400 }
      )
    }

    // ==================== API 密钥验证 ====================
    /**
     * 检查 API 密钥是否配置
     * - 未配置密钥时返回 500 错误
     * - 提示用户在 .env.local 中配置 DEEPSEEK_API_KEY
     */
    if (!API_KEY) {
      return NextResponse.json(
        { error: 'API 密钥未配置，请设置 DEEPSEEK_API_KEY 环境变量' },
        { status: 500 }
      )
    }

    // ==================== 构建系统提示词 ====================
    /**
     * 系统提示词（System Prompt）
     * @description 告诉 AI 模型它扮演的角色和能力范围
     *
     * 设计原则：
     * - 明确角色定位：专业营销文案专家
     * - 具体输出要求：生成 5 个不同风格的文案
     * - 风格多样化：幽默、情感、理性、紧迫感、故事性
     * - 格式要求：换行分隔，不编号，便于直接使用
     *
     * @see https://platform.deepseek.com/docs/prompting
     */
    const systemPrompt = `你是一位专业的营销文案专家。请根据用户输入的产品描述或想法，生成5个不同风格的吸引人的营销文案/标题。

要求：
1. 每个文案都要独特、有创意、能吸引目标用户
2. 涵盖不同风格：幽默、情感、理性、紧迫感、故事性
3. 文案要简洁有力，适合社交媒体、广告、详情页等场景
4. 直接输出文案，每条文案用换行分隔，不需要编号

示例输入：一款适合学生党的平价蓝牙耳机
示例输出：
"室友以为我中了彩票，其实只花了99元拥有了千元级音质"
"图书馆里最安静的崽，戴上它期末复习效率翻倍"
"平价耳机中的战斗机，学生党终于实现耳机自由"
"从图书馆到食堂，这副耳机陪我度过整个大学时光"
"别让贫穷限制你的听觉体验，这款耳机让你听到赚到"`

    // ==================== 调用 DeepSeek API ====================
    /**
     * 使用 fetch API 向 DeepSeek 发送请求
     *
     * 请求配置说明：
     * - method: POST 方法
     * - headers:
     *   - Content-Type: application/json 表示请求体是 JSON 格式
     *   - Authorization: Bearer <token> 用于身份验证
     * - body: 请求体，包含模型、消息列表和其他参数
     *
     * messages 数组格式：
     * - role: 'system' - 系统角色定义
     * - role: 'user' - 用户输入
     *
     * stream: true - 启用流式响应（关键参数）
     * temperature: 0.8 - 控制随机性（0-2，越高越有创意）
     * max_tokens: 1000 - 限制最大 token 数，控制响应长度
     */
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        stream: true,
        temperature: 0.8,
        max_tokens: 1000
      })
    })

    // ==================== 响应状态检查 ====================
    /**
     * 检查 API 响应状态
     * - response.ok 为 true 当状态码在 200-299 范围内
     * - 非成功状态时，记录错误信息并返回给客户端
     */
    if (!response.ok) {
      const errorData = await response.text()
      console.error('DeepSeek API error:', response.status, errorData)
      return NextResponse.json(
        { error: `API 请求失败: ${response.status}` },
        { status: response.status }
      )
    }

    // ==================== 创建流式响应 ====================
    /**
     * 创建自定义 ReadableStream 实现流式转发
     *
     * 为什么需要转发而不是直接返回？
     * - 原始响应是 DeepSeek 的流
     * - 需要将 DeepSeek 的 SSE 格式转换为客户端期望的格式
     * - 可以在此处添加额外的处理逻辑（如数据过滤、转换）
     *
     * 流的工作原理：
     * 1. 从 DeepSeek 的响应体获取 ReadableStream 读取器
     * 2. 循环读取流中的数据块（chunks）
     * 3. 解析每个 chunk 中的内容
     * 4. 将解析后的内容重新打包成 SSE 格式
     * 5. 通过 controller.enqueue() 发送到客户端
     */
    const encoder = new TextEncoder()  // 将字符串编码为字节流
    const decoder = new TextDecoder()  // 将字节流解码为字符串

    /**
     * 创建新的 ReadableStream
     * @description 实现自定义的数据转换逻辑
     *
     * start(controller) - 初始化函数，流创建时立即执行
     * @param controller - ReadableStreamDefaultController，用于控制流的生命周期
     */
    const stream = new ReadableStream({
      async start(controller) {
        // 获取原始响应的流读取器
        const reader = response.body?.getReader()

        // 如果无法获取读取器（响应体为空），直接关闭流
        if (!reader) {
          controller.close()
          return
        }

        let buffer = ''  // 缓冲区，用于存储不完整的 SSE 数据行

        try {
          // ==================== 流式读取循环 ====================
          /**
           * 持续读取流数据，直到流结束
           *
           * read() 返回 Promise，每次解析一个数据块：
           * - done: boolean - true 表示流已结束
           * - value: Uint8Array - 包含数据的字节数组
           */
          while (true) {
            const { done, value } = await reader.read()

            // 流结束时，发送结束标记
            if (done) {
              controller.enqueue(encoder.encode('data: [DONE]\n\n'))
              break
            }

            // ==================== 解码数据 ====================
            /**
             * 将字节数据解码为字符串
             * @param stream: true 允许处理不完整的 UTF-8 字符
             *   - 解码器会等待完整的字符后再返回
             *   - 不完整的数据会保留在内部缓冲区
             */
            buffer += decoder.decode(value, { stream: true })

            // ==================== 解析 SSE 数据 ====================
            /**
             * SSE (Server-Sent Events) 数据格式
             *
             * DeepSeek 返回的原始格式示例：
             * data: {"id":"1","object":"chat.completion.chunk","created":1234567890,"model":"deepseek-chat","choices":[{"index":0,"delta":{"content":"你"},"finish_reason":null}]}
             * data: {"id":"1","object":"chat.completion.chunk","created":1234567890,"model":"deepseek-chat","choices":[{"index":0,"delta":{"content":"好"},"finish_reason":null}]}
             * data: [DONE]
             *
             * 需要从中提取 delta.content 的内容
             */

            // 按换行符分割，处理所有完整的行
            const lines = buffer.split('\n')
            buffer = lines.pop() || ''  // 保留最后一行（可能不完整）

            // 遍历所有完整的行
            for (const line of lines) {
              // SSE 协议：数据行以 "data: " 开头
              if (line.startsWith('data: ')) {
                // 提取 "data: " 后面的内容
                const data = line.slice(6)

                // "[DONE]" 是约定的结束标记，直接转发给客户端
                if (data === '[DONE]') {
                  controller.enqueue(encoder.encode('data: [DONE]\n\n'))
                  continue
                }

                // ==================== 解析 JSON ====================
                try {
                  /**
                   * 解析 SSE 数据
                   * 原始数据结构：
                   * {
                   *   "choices": [{
                   *     "delta": {
                   *       "content": "生成的文字"
                   *     }
                   *   }]
                   * }
                   */
                  const parsed = JSON.parse(data)

                  // 提取 delta.content
                  const content = parsed.choices?.[0]?.delta?.content

                  // 如果有内容，转换为客户端期望的格式
                  if (content) {
                    // 简化的 SSE 格式：只包含 content 字段
                    // 格式：data: {"content": "文字"}\n\n
                    const sseData = JSON.stringify({ content })
                    controller.enqueue(encoder.encode(`data: ${sseData}\n\n`))
                  }
                } catch (e) {
                  // JSON 解析失败时忽略（可能是传输中的不完整数据）
                  // 不抛出错误，避免中断整个流程
                }
              }
            }
          }
        } catch (error) {
          // 流读取过程中发生错误
          console.error('Stream reading error:', error)
        } finally {
          // ==================== 清理工作 ====================
          // 释放读取器锁，允许后续使用
          reader.releaseLock()
          // 关闭流
          controller.close()
        }
      }
    })

    // ==================== 返回流式响应 ====================
    /**
     * 返回带有流式内容的响应
     *
     * 响应头说明：
     * - Content-Type: text/event-stream
     *   - 告诉浏览器这是一个 SSE（Server-Sent Events）流
     *   - 浏览器会自动解析并触发事件
     *
     * - Cache-Control: no-cache, no-transform
     *   - no-cache: 每次请求都从服务器获取最新数据
     *   - no-transform: 禁止中间代理转换响应内容
     *
     * - Connection: keep-alive
     *   - 保持连接活跃，避免频繁建立新连接
     *
     * - X-Accel-Buffering: no
     *   - Nginx 特定头：禁用缓冲，确保数据立即发送
     *   - 对于流式响应很重要，否则会有延迟
     */
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no'
      }
    })

  } catch (error: any) {
    // ==================== 全局错误处理 ====================
    /**
     * 捕获所有未处理的错误
     * - 记录错误日志到服务器控制台
     * - 返回通用的错误信息给客户端
     * - 状态码 500 表示服务器内部错误
     */
    console.error('API route error:', error)
    return NextResponse.json(
      { error: error.message || '服务器内部错误' },
      { status: 500 }
    )
  }
}
