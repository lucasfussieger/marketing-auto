import sql from '@/lib/db'

export async function GET() {
  const rows = await sql`SELECT id, context_text FROM context ORDER BY id LIMIT 1`
  if (!rows.length) return Response.json({ id: null, context_text: '' })
  return Response.json(rows[0])
}

export async function PUT(req: Request) {
  const { id, context_text } = (await req.json()) as {
    id: number | null
    context_text: string
  }

  if (id) {
    await sql`UPDATE context SET context_text = ${context_text} WHERE id = ${id}`
  } else {
    await sql`INSERT INTO context (context_text) VALUES (${context_text})`
  }

  return Response.json({ ok: true })
}
