export default defineEventHandler(async (event) => {
  const me = (await requireMember(event)).id
  const f = await readFields(event)
  const kind = choice(f.kind, ['person', 'post', 'comment'] as const, 'report')
  await limit(event, `report:${me}`, 20, 60)
  await dbRun(event, 'INSERT INTO reports (reporter, kind, target, reason, at) VALUES (?1, ?2, ?3, ?4, ?5)', me, kind, idField(f.target), choice(f.reason, REPORT_REASONS, 'reason'), Date.now())
  return { ok: true }
})
