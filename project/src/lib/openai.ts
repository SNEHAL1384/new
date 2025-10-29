import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
})

export interface AIRequest {
  system: string
  user: string
  temperature?: number
}

export async function getAIResponse({ system, user, temperature = 0.2 }: AIRequest): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      temperature,
      max_tokens: 1000
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      throw new Error('No response from AI')
    }

    return content
  } catch (error) {
    console.error('AI Request Error:', error)
    return 'Sorry, I could not generate insights at this time. Please try again later.'
  }
}