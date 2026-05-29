'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function RatingSection({ personId }) {
  const [stars, setStars] = useState(0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    if (stars === 0) return alert('Elige una valoración')

    setLoading(true)

    const { error } = await supabase
      .from('ratings')
      .insert({
        person_id: personId,
        stars,
        comment,
      })

    setLoading(false)

    if (error) {
      alert('Error al enviar valoración')
      console.error(error)
      return
    }

    setSent(true)
  }

  if (sent) {
    return (
      <div className="text-center text-green-400 text-lg mt-8">
        ¡Gracias por tu valoración! ★
      </div>
    )
  }

  return (
    <div className="bg-gray-900 rounded-xl p-6 flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-white">
        Deja tu valoración
      </h2>

      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStars(s)}
            onMouseEnter={() => setHover(s)}
            onMouseLeave={() => setHover(0)}
            className="text-4xl leading-none p-1 transition-transform hover:scale-110"
          >
            <span
              className={
                s <= (hover || stars)
                  ? 'text-yellow-400'
                  : 'text-gray-500'
              }
            >
              ★
            </span>
          </button>
        ))}
      </div>

      <textarea
        className="bg-gray-800 rounded-lg p-3 text-white resize-none h-24 outline-none"
        placeholder="Escribe un comentario (opcional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="bg-yellow-400 text-gray-950 font-bold rounded-lg py-3 hover:bg-yellow-300 transition disabled:opacity-50"
      >
        {loading ? 'Enviando...' : 'Enviar valoración'}
      </button>
    </div>
  )
}