/// <reference types="vite/client" />

declare module '*.webp' {
  const content: string
  export default content
}

declare module '*.jpg' {
  const content: string
  export default content
}

interface Window {
  api: {
    hideWindow: () => void
    onWindowShown: (callback: () => void) => void
  }
}
