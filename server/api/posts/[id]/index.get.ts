export default defineEventHandler(async event => getPost(event, (await requireMember(event)).id))
