import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const { data: people } = await supabase
    .from('people')
    .select('*')
    .order('name')

  return (
    <main className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-md mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2">Ratings</h1>
        <p className="text-gray-400 text-center mb-10">Valora a las personas</p>

        <div className="flex flex-col gap-3">
          {people?.map((person) => (
            <Link
              key={person.id}
              href={`/${person.slug}`}
              className="bg-gray-900 hover:bg-gray-800 transition rounded-xl px-6 py-4 text-lg font-medium"
            >
              {person.name}
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
