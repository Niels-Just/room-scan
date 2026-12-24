import 'fake-indexeddb/auto'
import { expect, test } from 'vitest'
import { toFiles } from './save-copies'
import { deviceStore } from './store'

const bytes = async (file: File) => [...new Uint8Array(await file.arrayBuffer())]

test('keeps the original bytes, date and fingerprint, separately per phase', async () => {
  const original = new File([new Uint8Array([0xff, 0xd8, 0, 1, 2])], 'image.jpg', { type: 'image/jpeg', lastModified: 1234 })
  await deviceStore.add('move-in', 'walls', original)
  await deviceStore.add('move-in', 'walls', original)
  await deviceStore.add('move-out', 'walls', original)

  const captures = await deviceStore.list('move-in')
  expect(captures).toHaveLength(2)
  const [first] = captures
  expect(await bytes(first!.file)).toEqual([0xff, 0xd8, 0, 1, 2])
  expect(first!.addedAt).toMatch(/^\d{4}-\d\d-\d\dT.*Z$/)
  // printf '\xff\xd8\x00\x01\x02' | shasum -a 256
  expect(first!.sha256).toBe('7c6b4dd091be0170b87e40d0f8d551c9fbfd99d41d3f0b6fefa4fa7fba33b218')

  // Phones call every photo image.jpg, so copies need unique names.
  const copies = toFiles(captures)
  expect(new Set(copies.map((copy) => copy.name)).size).toBe(3)
  expect(await bytes(copies[0]!)).toEqual([0xff, 0xd8, 0, 1, 2])
  expect(await copies[2]!.text()).toContain('7c6b4dd091be0170b87e40d0f8d551c9fbfd99d41d3f0b6fefa4fa7fba33b218')

  await deviceStore.remove(first!.id)
  expect(await deviceStore.list('move-in')).toHaveLength(1)
  expect(await deviceStore.list('move-out')).toHaveLength(1)
})
