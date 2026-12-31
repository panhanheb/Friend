export default defineEventHandler(async event => getPerson(event, (await requireMember(event)).id, idField(getRouterParam(event, 'id'))))
