'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export default function Home() {
  const [people, setPeople] = useState([])
  const [query, setQuery] = useState('')
  const [sortOrder, setSortOrder] = useState('best') // 'best' | 'worst' | 'name'

  useEffect(() => {
    async function fetchPeople() {
      // Traemos las personas junto con el promedio de sus ratings
      const { data, error } = await supabase
        .from('people')
        .select(`
          *,
          ratings(stars)
        `)

      if (error) {
        console.error(error)
        return
      }

      // Calculamos el promedio de estrellas para cada persona
      const peopleWithAvg = (data || []).map((person) => {
        const ratingsList = person.ratings || []
        const avg =
          ratingsList.length > 0
            ? ratingsList.reduce((sum, r) => sum + r.stars, 0) / ratingsList.length
            : null
        return {
          ...person,
          avgStars: avg,
          ratingCount: ratingsList.length,
        }
      })

      setPeople(peopleWithAvg)
    }

    fetchPeople()
  }, [])

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    let result = q
      ? people.filter((person) => person.name.toLowerCase().includes(q))
      : [...people]

    if (sortOrder === 'best') {
      result.sort((a, b) => {
        if (a.avgStars === null && b.avgStars === null) return 0
        if (a.avgStars === null) return 1
        if (b.avgStars === null) return -1
        return b.avgStars - a.avgStars
      })
    } else if (sortOrder === 'worst') {
      result.sort((a, b) => {
        if (a.avgStars === null && b.avgStars === null) return 0
        if (a.avgStars === null) return 1
        if (b.avgStars === null) return -1
        return a.avgStars - b.avgStars
      })
    } else {
      result.sort((a, b) => a.name.localeCompare(b.name))
    }

    return result
  }, [query, people, sortOrder])

  function renderStars(avg) {
    if (avg === null) return <span className="text-gray-600 text-sm">Sin valoraciones</span>
    const full = Math.round(avg)
    return (
      <span className="text-yellow-400 text-sm tracking-tight">
        {'★'.repeat(full)}
        <span className="text-gray-600">{'★'.repeat(5 - full)}</span>
        <span className="text-gray-400 ml-1">({avg.toFixed(1)})</span>
      </span>
    )
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-md mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2">Ratings</h1>
        <p className="text-gray-400 text-center mb-6">Valora a las personas</p>

        {/* Buscador */}
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar persona..."
          className="w-full px-4 py-3 mb-3 rounded-xl bg-gray-900 text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Menú de ordenación */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setSortOrder('best')}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition ${
              sortOrder === 'best'
                ? 'bg-yellow-400 text-gray-950'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            ★ Mejor valorados
          </button>
          <button
            onClick={() => setSortOrder('worst')}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition ${
              sortOrder === 'worst'
                ? 'bg-yellow-400 text-gray-950'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            ★ Peor valorados
          </button>
          <button
            onClick={() => setSortOrder('name')}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition ${
              sortOrder === 'name'
                ? 'bg-yellow-400 text-gray-950'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            A–Z
          </button>
        </div>

        {/* Lista */}
        <div className="flex flex-col gap-3">
          {filtered.map((person) => (
            <Link
              key={person.id}
              href={`/${person.slug}`}
              className="bg-gray-900 hover:bg-gray-800 transition rounded-xl px-6 py-4 flex justify-between items-center"
            >
              <span className="text-lg font-medium">{person.name}</span>
              <div className="flex flex-col items-end">
                {renderStars(person.avgStars)}
                {person.ratingCount > 0 && (
                  <span className="text-gray-500 text-xs mt-0.5">
                    {person.ratingCount} {person.ratingCount === 1 ? 'valoración' : 'valoraciones'}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
