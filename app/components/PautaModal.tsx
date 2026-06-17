'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface Slide {
  slide: number
  titulo: string
  texto: string
}

interface Props {
  newsTitle: string
  newsDescription: string
  onClose: () => void
}

type ModalState = 'form' | 'generating' | 'preview' | 'saving' | 'saved'

const FUNNEL_OPTIONS = [
  { label: 'Topo', description: 'Audiência nova, tema amplo' },
  { label: 'Meio', description: 'Quem já acompanha tatuagem' },
  { label: 'Fundo', description: 'Quem quer tatuar ou já é tatuado' },
]

function SlideCard({ slide, total, imgSrc }: { slide: Slide; total: number; imgSrc?: string }) {
  const isFirst = slide.slide === 1
  return (
    <div
      className="relative overflow-hidden rounded-lg bg-zinc-900"
      style={{ aspectRatio: '4 / 5' }}
    >
      {imgSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imgSrc} alt="" className="absolute inset-0 w-full h-full object-cover" />
      )}
      <div className="absolute inset-0 bg-black/55" />
      <div className="absolute top-0 left-0 right-0 px-2 pt-2">
        <span className="text-[9px] font-semibold uppercase tracking-widest text-white/60">
          {slide.slide} / {total}
        </span>
      </div>
      <div className="absolute bottom-0 left-0 right-0 m-2 flex flex-col gap-1">
        {slide.titulo && (
          <p className="font-bold text-[11px] leading-tight text-white">{slide.titulo}</p>
        )}
        <p className={`${isFirst ? 'text-[10px]' : 'text-[9px]'} text-white/90 leading-snug`}>
          {slide.texto}
        </p>
      </div>
    </div>
  )
}

export default function PautaModal({ newsTitle, newsDescription, onClose }: Props) {
  const router = useRouter()
  const [modalState, setModalState] = useState<ModalState>('form')
  const [funnel, setFunnel] = useState('')
  const [suggestion, setSuggestion] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [slides, setSlides] = useState<Slide[]>([])
  const [images, setImages] = useState<string[]>([])

  async function handleGenerate() {
    setModalState('generating')
    setError(null)

    try {
      const [carouselRes, imgRes] = await Promise.all([
        fetch('/api/generate-carousel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            newsTitle,
            newsDescription,
            funnelLevel: funnel,
            userSuggestion: suggestion,
          }),
        }),
        fetch('/api/images'),
      ])

      const carouselData = await carouselRes.json()
      const imgData = await imgRes.json()

      if (carouselData.error) throw new Error(carouselData.error)
      if (!Array.isArray(carouselData.slides) || carouselData.slides.length === 0) {
        throw new Error('Nenhum slide retornado.')
      }

      setSlides(carouselData.slides)
      setImages(imgData.images ?? [])
      setModalState('preview')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro desconhecido.')
      setModalState('form')
    }
  }

  async function handleSave() {
    setModalState('saving')
    try {
      const res = await fetch('/api/carousels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newsTitle, slides, images }),
      })
      if (!res.ok) throw new Error('Erro ao salvar.')
      setModalState('saved')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar.')
      setModalState('preview')
    }
  }

  const isGenerating = modalState === 'generating'
  const isSaving = modalState === 'saving'

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && modalState !== 'generating' && modalState !== 'saving')
          onClose()
      }}
    >
      <div className="w-full sm:max-w-2xl bg-zinc-900 border border-zinc-700 rounded-t-2xl sm:rounded-2xl p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-widest font-medium mb-1">
              {modalState === 'saved' ? 'Carrossel salvo' : 'Pauta selecionada'}
            </p>
            <p className="text-white font-semibold text-sm leading-snug line-clamp-2">{newsTitle}</p>
          </div>
          {modalState !== 'generating' && modalState !== 'saving' && (
            <button
              onClick={onClose}
              className="shrink-0 text-zinc-500 hover:text-white transition-colors"
              aria-label="Fechar"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
                <line x1="4" y1="4" x2="16" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="16" y1="4" x2="4" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>

        {/* FORM STATE */}
        {(modalState === 'form' || modalState === 'generating') && (
          <>
            <div className="flex flex-col gap-2">
              <p className="text-xs text-zinc-400 font-medium">Nível do funil</p>
              <div className="flex gap-2">
                {FUNNEL_OPTIONS.map(({ label, description }) => (
                  <button
                    key={label}
                    onClick={() => setFunnel(label)}
                    disabled={isGenerating}
                    className={`flex-1 flex flex-col items-start px-3 py-2.5 rounded-xl border text-left transition-colors ${
                      funnel === label
                        ? 'bg-white text-black border-white'
                        : 'border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white'
                    } disabled:opacity-50`}
                  >
                    <span className="text-sm font-semibold">{label}</span>
                    <span className={`text-xs leading-tight mt-0.5 ${funnel === label ? 'text-zinc-600' : 'text-zinc-500'}`}>
                      {description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="suggestion" className="text-xs text-zinc-400 font-medium">
                Sua sugestão <span className="text-zinc-600">(opcional)</span>
              </label>
              <textarea
                id="suggestion"
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                disabled={isGenerating}
                placeholder="Como você imagina esse carrossel? O que destacaria, qual abordagem, pra quem está falando..."
                rows={3}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 resize-none disabled:opacity-50"
              />
            </div>

            {error && (
              <p className="text-red-400 text-xs bg-red-950/40 border border-red-800 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3 rounded-full bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? 'Gerando carrossel…' : 'Gerar carrossel'}
            </button>
          </>
        )}

        {/* PREVIEW STATE */}
        {(modalState === 'preview' || modalState === 'saving') && (
          <>
            <div className="grid grid-cols-3 gap-2">
              {slides.map((slide, i) => (
                <SlideCard
                  key={slide.slide}
                  slide={slide}
                  total={slides.length}
                  imgSrc={images[i % Math.max(images.length, 1)]}
                />
              ))}
            </div>

            {error && (
              <p className="text-red-400 text-xs bg-red-950/40 border border-red-800 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => { setModalState('form'); setError(null) }}
                disabled={isSaving}
                className="flex-1 py-3 rounded-full border border-zinc-700 text-zinc-400 font-semibold text-sm hover:border-zinc-500 hover:text-white transition-colors disabled:opacity-50"
              >
                Refazer
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 py-3 rounded-full bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Salvando…' : 'Salvar carrossel'}
              </button>
            </div>
          </>
        )}

        {/* SAVED STATE */}
        {modalState === 'saved' && (
          <>
            <p className="text-zinc-400 text-sm">
              O carrossel foi salvo e está disponível em Carrosseis.
            </p>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-full border border-zinc-700 text-zinc-400 font-semibold text-sm hover:border-zinc-500 hover:text-white transition-colors"
              >
                Fechar
              </button>
              <button
                onClick={() => router.push('/carrossel')}
                className="flex-1 py-3 rounded-full bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition-colors"
              >
                Ver carrosseis
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  )
}
