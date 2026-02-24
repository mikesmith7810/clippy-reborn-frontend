export async function getResponse(input: string): Promise<string> {
  const res = await fetch('http://localhost:8080/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: input })
  })
  if (!res.ok) throw new Error('Backend error')
  const data = await res.json()
  return data.reply
}
