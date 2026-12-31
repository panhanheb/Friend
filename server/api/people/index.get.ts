/** Search members. Every word must match the name, city, or an interest. */
export default defineEventHandler(async (event) => {
  const me = await requireMember(event)
  const query = getQuery(event)
  const values: (string | number)[] = [me.id]
  const bind = (value: string | number) => `?${values.push(value)}`
  const where = [FINDABLE]
  const words = String(query.q ?? '').slice(0, 60).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8)
  for (const word of words) where.push(`instr(lower(u.name || ' ' || u.city || ' ' || u.interests), ${bind(word)}) > 0`)
  if (query.city) where.push(`u.city = ${bind(choice(query.city, CITIES, 'city'))}`)
  if (query.online === '1') where.push(`u.seen_at > ${bind(Date.now() - 300_000)}`)
  // Interest names come from our own list, never from the request.
  const has = (interest: string) => `(instr(u.interests, '"${interest}"') > 0)`
  const wanted = INTERESTS.filter(i => String(query.interests ?? '').split(',').includes(i))
  if (wanted.length) where.push(`(${wanted.map(has).join(' OR ')})`)

  const total = await dbOne<{ n: number }>(event, `SELECT count(*) n FROM users u WHERE ${where.join(' AND ')}`, ...values)
  const mine: string[] = JSON.parse(me.interests)
  const shared = INTERESTS.filter(i => mine.includes(i)).map(has).join(' + ') || '0'
  const sort = SORTS.find(s => s === query.sort) ?? 'recommended'
  const order = sort === 'recommended'
    ? `(${shared}) * 3 + (u.city <> '' AND u.city = ${bind(me.city)}) * 2 DESC,`
    : { shared: `(${shared}) DESC,`, online: 'u.seen_at DESC,', name: '' }[sort]
  const size = Math.min(Math.max(Number(query.limit) || 24, 1), 240)
  const rows = await dbAll(event, `${PERSON} WHERE ${where.join(' AND ')} ORDER BY ${order} u.name COLLATE NOCASE LIMIT ${Math.floor(size)}`, ...values)
  return { total: total?.n ?? 0, people: rows.map(toPerson) }
})
