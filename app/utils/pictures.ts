const canvasBlob = (canvas: HTMLCanvasElement) => new Promise<Blob>((resolve, reject) =>
  canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not save the picture')), 'image/jpeg', .86))

export function openPicture(file: Blob) {
  return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error('We can’t open that file. Choose a JPEG, PNG, or WebP picture.')
  })
}
/** Shrink a picture for the web. Redrawing it also drops hidden data such as the GPS location. */
export async function shrinkPicture(file: Blob, longest = 1600) {
  const bitmap = await openPicture(file)
  const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return { blob: await canvasBlob(canvas), width: canvas.width, height: canvas.height }
}
export { canvasBlob }
