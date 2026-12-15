import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'

const worker=readFileSync(new URL('../crates/rag-engine/src/main.rs',import.meta.url),'utf8')
const chunks=readFileSync(new URL('../crates/db/queries/chunks.sql',import.meta.url),'utf8')
// Capture the worker error branch and the production queue predicate, not copies of them.
const errorBlock=worker.split('Failed to process embedding id')[1]
assert.ok(errorBlock,'Embedding failure branch must be reviewed')
const failure=errorBlock.match(/UPDATE\s+rag\.chunks\s+SET\s+processed\s*=\s*TRUE\s+WHERE\s+id\s*=\s*\$1/i)?.[0]
const queue=chunks.match(/FROM\s+rag\.chunks\s+WHERE\s+(processed\s+IS\s+NOT\s+TRUE)\s+ORDER BY/i)?.[1]
assert.ok(failure&&queue,'Contract changed: update reproduction against current code')
const db=new DatabaseSync(':memory:')
try{
 db.exec("ATTACH DATABASE ':memory:' AS rag")
 db.exec("CREATE TABLE rag.chunks(id INTEGER PRIMARY KEY, processed BOOLEAN DEFAULT FALSE, embeddings TEXT); INSERT INTO rag.chunks(id) VALUES (1),(2)")
 const pending=()=>db.prepare('SELECT id FROM rag.chunks WHERE '+queue+' ORDER BY id').all().map(row=>row.id)
 assert.deepEqual(pending(),[1,2])
 db.prepare(failure.replace('$1','?')).run(1)
 const failed=db.prepare('SELECT processed, embeddings FROM rag.chunks WHERE id=1').get()
 assert.equal(failed.processed,1)
 assert.equal(failed.embeddings,null)
 assert.deepEqual(pending(),[2])
 console.log('REPRODUCED: failed embedding is processed without a vector and leaves the worker queue; untouched control stays pending')
}finally{db.close()}
