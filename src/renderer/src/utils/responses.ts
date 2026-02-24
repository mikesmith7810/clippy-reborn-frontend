const rules: Array<{ match: (input: string) => boolean; reply: string }> = [
  {
    match: (s) => /\b(hi|hello|hey)\b/.test(s),
    reply: "Hi Mike! Great to see you! 👋"
  },
  {
    match: (s) => s.includes('how are you'),
    reply: "Doing great, thanks for asking! Ready to help. 😊"
  },
  {
    match: (s) => s.includes('your name') || s.includes('who are you'),
    reply: "I'm Clippy, your personal assistant! I'll get smarter soon."
  },
  {
    match: (s) => s.includes('joke'),
    reply: "Why do Java developers wear glasses? Because they don't C#! 😄"
  },
  {
    match: (s) => s.includes('weather'),
    reply: "I'd look outside if I were you... I'm not quite connected to the internet yet! 🌤️"
  },
  {
    match: (s) => s.includes('time'),
    reply: `It's ${new Date().toLocaleTimeString()} — time to get things done!`
  },
  {
    match: (s) => s.includes('bye') || s.includes('goodbye'),
    reply: "See you later! Press Ctrl+/ to bring me back. 👋"
  }
]

export function getResponse(input: string): string {
  const lower = input.toLowerCase().trim()
  const match = rules.find((r) => r.match(lower))
  return match?.reply ?? "Interesting! I'll be able to help with that once I'm connected to a backend. Stay tuned!"
}
