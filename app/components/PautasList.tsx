'use client'

import { useEffect, useState } from 'react'
import PautaModal from './PautaModal'

interface NewsItem {
  title: string
  description: string
}

type Category = 'tatuagem' | 'tecnologia' | 'arte' | 'polemicas'

const TABS: { key: Category; label: string }[] = [
  { key: 'tatuagem', label: 'Tatuagem' },
  { key: 'tecnologia', label: 'Tecnologia' },
  { key: 'arte', label: 'Arte' },
  { key: 'polemicas', label: 'Polêmicas' },
]

export default function PautasList() {
  const [data, setData] = useState<Record<string, NewsItem[]>>({})
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Category>('tatuagem')
  const [selected, setSelected] = useState<NewsItem | null>(null)

  useEffect(() => {
    fetch('/api/pautas')
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => setData({}))
      .finally(() => setLoading(false))
  }, [])

  const items: NewsItem[] = data[tab] ?? []

  return (
    <>
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col px-6 py-16 gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Pautas</h1>
          <p className="text-zinc-400 text-sm">Notícias recentes para usar como base de carrossel.</p>
        </div>

        <div className="flex gap-1.5 flex-wrap">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                tab === key
                  ? 'bg-white text-black'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex flex-col gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-zinc-900 rounded-xl p-5 animate-pulse h-28" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-zinc-500 text-sm">Nenhuma notícia encontrada.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((item, i) => (
              <div
                key={i}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col gap-3"
              >
                <div className="flex flex-col gap-1">
                  <p className="text-white font-semibold text-sm leading-snug">{item.title}</p>
                  {item.description && (
                    <p className="text-zinc-400 text-xs leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setSelected(item)}
                  className="self-start px-4 py-1.5 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-medium hover:bg-zinc-700 hover:text-white hover:border-zinc-600 transition-colors"
                >
                  Usar como pauta
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <PautaModal
          newsTitle={selected.title}
          newsDescription={selected.description}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}
