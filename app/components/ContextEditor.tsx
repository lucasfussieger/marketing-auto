'use client'

import { useEffect, useRef, useState } from 'react'

type Status = 'idle' | 'loading' | 'saving' | 'saved' | 'error'

export default function ContextEditor() {
  const [text, setText] = useState('')
  const [id, setId] = useState<number | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    fetch('/api/context')
      .then((r) => r.json())
      .then((data: { id: number | null; context_text: string }) => {
        setText(data.context_text ?? '')
        setId(data.id ?? null)
        setStatus('idle')
      })
      .catch(() => setStatus('error'))
  }, [])

  async function save() {
    if (status === 'saving') return
    setStatus('saving')
    try {
      await fetch('/api/context', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, context_text: text }),
      })
      setStatus('saved')
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setStatus('idle'), 2500)
    } catch {
      setStatus('error')
    }
  }

  const charCount = text.length

  return (
    <div className="flex flex-col gap-8 px-10 py-10 max-w-3xl w-full mx-auto">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-white tracking-tight">Contexto</h1>
        <p className="text-zinc-400 text-sm">
          Descreva o perfil do estúdio, estilo de tatuagem e tom de voz. Esse contexto será
          enviado à IA toda vez que um carrossel for gerado.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <textarea
          className="w-full min-h-72 resize-y rounded-xl bg-zinc-900 border border-zinc-700 text-white text-sm leading-relaxed px-4 py-3 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors disabled:opacity-50"
          placeholder="Ex: Estúdio especializado em tatuagem realista em São Paulo. Nosso público são adultos entre 25-40 anos apaixonados por arte. Tom: profissional, inspirador, acessível..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={status === 'loading' || status === 'saving'}
        />

        <div className="flex items-center justify-between">
          <span className="text-zinc-600 text-xs">{charCount} caracteres</span>

          <button
            onClick={save}
            disabled={status === 'loading' || status === 'saving'}
            className={`px-6 py-2 rounded-full text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              status === 'saved'
                ? 'bg-green-600 text-white'
                : 'bg-white text-black hover:bg-zinc-200'
            }`}
          >
            {status === 'loading'
              ? 'Carregando…'
              : status === 'saving'
              ? 'Salvando…'
              : status === 'saved'
              ? 'Salvo!'
              : 'Salvar contexto'}
          </button>
        </div>

        {status === 'error' && (
          <p className="text-red-400 text-xs">Erro ao conectar com o banco. Tente novamente.</p>
        )}
      </div>
    </div>
  )
}
