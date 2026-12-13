import { globSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const read = file => readFileSync(file, 'utf8')
const manifest = JSON.parse(read('project_policy/enforcement.json'))
const anchors = new Map()
const references = []
const policies = new Set()
const uuid = '[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}'
const heading = new RegExp('^# .+ \\{#(' + uuid + ')\\}$','m')
for (const file of globSync(['*.md','docs/**/*.md','policy/**/*.md','project_policy/**/*.md'])) {
  const body = read(file)
  const id = body.match(heading)?.[1]
  assert(id && !anchors.has(id), 'Missing or duplicate ID in ' + file)
  const item = file.match(/^(policy|project_policy)\/(must|should|may)\/([a-z0-9-]+)\.md$/)
  if (/^(policy|project_policy)\//.test(file) && !file.endsWith('/README.md')) {
    assert(item && body.startsWith('# ') && body.split('\n')[0].endsWith('{#'+id+'}'),file)
    const level = body.match(/^Level: (MUST|SHOULD|MAY)(?: NOT)?$/m)?.[1]
    assert.equal(level?.toLowerCase(), item[2],file)
    if (item[1]==='policy') {
      policies.add(id)
      assert.equal(manifest[id]?.file,file,file)
      assert.equal(manifest[id]?.review,true,file)
    }
  }
  anchors.set(id,{file,label:item ? item[2]+'/'+item[3] : file})
  for (const match of body.matchAll(/\[([^\]]+)\]\(#([a-f0-9-]+)\)/g)) {
    references.push({file,label:match[1],id:match[2]})
  }
}
for (const {file,label,id} of references) {
  const target = anchors.get(id)
  assert.equal(target?.label,label,file+' -> '+label+' '+id)
  assert(!(file.startsWith('policy/') && target.file.startsWith('project_policy/')),file)
}
assert.deepEqual(policies,new Set(Object.keys(manifest)))
assert.equal(manifest['0c669784-f5a2-46be-8cf1-eaeaa283edd2'].procedure,'policy/README.md')
console.log('Verified %d documents and %d references',anchors.size,references.length)
