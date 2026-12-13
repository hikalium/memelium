// IndexedDB belongs to the origin. Use one entry per deployment directory
// so /tools/app/ and /tools/app/index.html share the same selection.
const directory = new URL('.', location.href).pathname
const store = 'avatars'

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('memelium:models', 1)
    let blocked = false
    request.onblocked = () => {
      blocked = true
      reject(new Error('Model database upgrade blocked'))
    }
    request.onupgradeneeded = () => request.result.createObjectStore(store)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      if (blocked) request.result.close()
      else resolve(request.result)
    }
  })
}

export class ModelChanged extends Error {}
type Entry = {revision:string; file:File}

// Compare and write under the same IndexedDB lock, including when creating
// a new entry. A second tab can change even a file with the same name.
async function transact(change?:{expected?:string; next?:Entry}) {
  const db = await open()
  try {
    return await new Promise<Entry | undefined>((resolve,reject) => {
      const tx = db.transaction(store, change ? 'readwrite' : 'readonly')
      const models = tx.objectStore(store)
      const request = models.get(directory)
      let result:Entry | undefined
      let conflict = false
      request.onsuccess = () => {
        result = request.result
        if (!change) return
        if (result?.revision !== change.expected) {
          conflict = true
          tx.abort()
          return
        }
        result = change.next
        if (result) models.put(result,directory)
        else models.delete(directory)
      }
      // A quota failure can abort the transaction after the request succeeds.
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(conflict ? new ModelChanged() : tx.error)
    })
  } finally {
    db.close()
  }
}

export function readModel() {
  return transact()
}

export async function saveModel(file:File, expected?:string) {
  const copy = new File([await file.arrayBuffer()], file.name, {type:file.type})
  const revision = crypto.randomUUID()
  await transact({expected, next:{revision,file:copy}})
  return revision
}

export async function deleteModel(expected?:string) {
  await transact({expected})
}
