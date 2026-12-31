/** How often one member may do things that reach other people or use storage: [times, minutes]. */
const PACE = {
  post: [[20, 60], [50, 1440]],
  photo: [[20, 60]],
  message: [[40, 1], [600, 60]],
  comment: [[15, 1], [120, 60]],
  reaction: [[60, 1]],
  request: [[60, 60]],
} as const

export async function pace(event: Parameters<typeof limit>[0], me: string, action: keyof typeof PACE) {
  for (const [times, minutes] of PACE[action]) await limit(event, `${action}-${minutes}:${me}`, times, minutes, 'You’re doing that too fast. Wait a while, then try again.')
}
