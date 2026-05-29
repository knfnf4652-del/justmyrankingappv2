import { supabase } from '@/lib/supabase'
import RatingSection from '@/components/RatingSection'

export default async function PersonPage({ params }) {
  const { slug } = await params

  const { data: person } = await supabase
    .from('people')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!person) return <div className="text-white p-8">Persona no encontrada</div>

  const { data: ratings } = await supabase
    .from('ratings')
    .select('*')
    .eq('person_id', person.id)
    .order('created_at', { ascending: false })

  const average = ratings?.length
    ? (ratings.reduce((acc, r) => acc + r.stars, 0) / ratings.length).toFixed(1)
    : null

  const comments = ratings?.filter(r => r.comment && r.comment.trim() !== '')

  return (
    <main className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-md mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2">{person.name}</h1>
        <div className="text-center mb-8">
          {average ? (
            <p className="text-yellow-400 text-2xl">⭐ {average} / 5</p>
          ) : (
            <p className="text-gray-400">Sin valoraciones aún</p>
          )}
          <p className="text-gray-500 text-sm">{ratings?.length || 0} valoraciones</p>
        </div>

        <RatingSection personId={person.id} />

        {comments?.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">Comentarios</h2>
            <div className="flex flex-col gap-3">
              {comments.map((r) => (
                <div key={r.id} className="bg-gray-900 rounded-xl p-4">
                  <p className="text-yellow-400 text-sm mb-1">{'⭐'.repeat(r.stars)}</p>
                  <p className="text-gray-300">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}