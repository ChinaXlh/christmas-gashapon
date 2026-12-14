import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { getFortune, ornaments } from '../src/lib/fortune.ts'
import { fortuneHandler } from '../api/fortune.ts'

const words = ['熬夜冠军', '暴富失败', '健身达人']
const example = { title:'好运收藏家', message:'愿你的努力都在明年开花。', lucky:'勇气', score:91 }

test('无密钥时不发出请求，四种挂件都能获得包含三个关键词的签文',async t=>{
  globalThis.__HAS_AI__ = false
  const network = t.mock.method(globalThis,'fetch',async()=>{throw Error('Unexpected fetch')})
  for (let i=0;i<ornaments.length;i++){
    const item = await getFortune(words,i)
    assert.ok(words.every(w=>item.message.includes(w)))
    assert.ok(item.title && item.lucky && item.score<=100 && item.score>0)
  }
  assert.equal(network.mock.calls.length,0)
})

test('有效签文会展示，畸形响应、越界指数、超时和服务错误会回退',async t=>{
  globalThis.__HAS_AI__ = true
  const queue = [
    Response.json(example), Response.json({...example,score:103}), new Response('not json'),
    new Response(null,{status:503}), null
  ]
  t.mock.method(globalThis,'fetch',async()=>{
    const data = queue.shift()
    if (data===null) throw new DOMException('timeout','TimeoutError')
    return data
  })
  assert.deepEqual(await getFortune(words,0),example)
  while(queue.length) assert.match((await getFortune(words,0)).message,/熬夜冠军/)
})

async function request(env,body,parsed=false) {
  const req=Readable.from([JSON.stringify(body)])
  if (parsed) req.body=body
  req.method='POST'
  req.headers={'content-type':'application/json'}
  const res={
    setHeader(){},
    writeHead(status){this.status=status;return this},
    end(payload){this.payload=payload}
  }
  await fortuneHandler(env)(req,res)
  return res
}

test('Vercel 已解析的 JSON 对象仍执行校验，缺少密钥时不调用上游',async t=>{
  const upstream=t.mock.method(globalThis,'fetch',async()=>Response.json({
    choices:[{message:{content:JSON.stringify(example)}}]
  }))
  const env={VITE_API_KEY:'test-only'}
  assert.equal((await request({},words,true)).status,204)
  assert.equal((await request(env,['invalid'],true)).status,400)
  const result=await request(env,words,true)
  assert.deepEqual(JSON.parse(result.payload),example)
  assert.equal(upstream.mock.calls.length,1)
})

test('服务端按 OpenAI Chat Completions 发送，密钥只出现在上游鉴权头',async t=>{
  const env={VITE_API_KEY:'test-only', VITE_API_BASE_URL:'https://provider.invalid/v1/', VITE_API_MODEL:'mock'}
  const upstream=t.mock.method(globalThis,'fetch',async()=>Response.json({
    choices:[{message:{content:JSON.stringify({...example,extra:'hidden'})}}]
  }))
  assert.equal((await request({},words)).status,204)
  assert.equal((await request(env,[''])).status,400)
  const res=await request(env,words)
  assert.equal(upstream.mock.calls.length,1)
  const [url,opts]=upstream.mock.calls[0].arguments
  assert.equal(url,'https://provider.invalid/v1/chat/completions')
  assert.equal(opts.headers.Authorization,'Bearer test-only')
  const body=JSON.parse(opts.body)
  assert.equal(body.model,'mock')
  assert.deepEqual(JSON.parse(body.messages[1].content),words)
  assert.equal(res.status,200)
  assert.deepEqual(JSON.parse(res.payload),example)
})
