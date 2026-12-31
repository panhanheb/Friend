/** Update the profile or privacy settings. Only the fields that were sent change. */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const f = await readFields(event)
  const interests = Array.isArray(f.interests) ? INTERESTS.filter(i => (f.interests as unknown[]).includes(i)) : null
  await dbRun(event, 'UPDATE users SET name = ?2, bio = ?3, city = ?4, interests = ?5, request_policy = ?6, default_audience = ?7 WHERE id = ?1',
    user.id,
    f.name === undefined ? user.name : textField(f.name, 'Display name', 40, true),
    f.bio === undefined ? user.bio : textField(f.bio, 'Bio', 300),
    f.city === undefined ? user.city : f.city === '' ? '' : choice(f.city, CITIES, 'city'),
    interests ? JSON.stringify(interests) : user.interests,
    f.requestPolicy === undefined ? user.request_policy : choice(f.requestPolicy, REQUEST_POLICIES, 'request setting'),
    f.defaultAudience === undefined ? user.default_audience : choice(f.defaultAudience, AUDIENCES, 'audience'))
  return { me: await describeMe(event, (await currentUser(event))!) }
})
