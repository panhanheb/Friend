export default defineEventHandler(async event => resendCode(event, idField((await readFields(event)).id)))
