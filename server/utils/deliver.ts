import type { H3Event } from 'h3'

/** Fail early, with a clear reason, when this site can't send codes yet. */
export function requireDelivery(event: H3Event, kind: ContactKind) {
  const env = useEnv(event)
  if (env.DEMO_CODES === 'on') return
  const ready = kind === 'email' ? env.EMAIL && env.EMAIL_FROM : env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_FROM
  if (!ready) throw fail(503, kind === 'email' ? 'Email codes aren’t set up on this site yet.' : 'Phone codes aren’t set up on this site yet. Try email.')
}

/** Email goes through Cloudflare Email Sending, SMS through Twilio. */
export async function sendText(event: H3Event, to: { kind: ContactKind, value: string }, subject: string, text: string) {
  const env = useEnv(event)
  try {
    if (to.kind === 'email') {
      await env.EMAIL!.send({ to: to.value, from: env.EMAIL_FROM!, subject, text, html: `<p>${text}</p>` })
      return
    }
    await $fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Messages.json`, {
      method: 'POST',
      headers: { Authorization: `Basic ${btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`)}` },
      body: new URLSearchParams({ To: to.value, From: env.TWILIO_FROM!, Body: text }),
    })
  }
  catch (error) {
    console.error(`Could not send ${to.kind} code:`, error instanceof Error ? error.name : 'unknown error')
    throw fail(502, 'We couldn’t send the code. Try again in a moment.')
  }
}
