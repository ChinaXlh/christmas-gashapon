declare const __HAS_AI__: boolean
export type Fortune = { title:string; message:string; lucky:string; score:number }
export const ornaments = ['星光圣诞树','围巾小雪人','红金礼物盒','金色圣诞星'] as const
export const colors = ['#02603d','#13765b','#d70419','#ffb638']
export type Phase = 'input' | 'spin' | 'roll' | 'ready' | 'open' | 'result' | 'reset'

const themes: [RegExp, string, string, string][] = [
  [/熬夜|加班|失眠|晚睡|夜猫/, '熬夜修仙锦鲤','月亮都想给你发全勤奖','好眠'],
  [/富|钱|穷|工资|理财|存款/, '财神候补选手','你的暴富申请终于排到了人工窗口','盈余'],
  [/健身|跑|运动|减肥|瑜伽/, '元气续航王','连圣诞老人都想找你借两格体力','突破'],
  [/旅行|远方|自由|出发|城市/, '在逃探险家','你的行李箱已经自己站到门口了','奇遇'],
  [/学习|考试|上岸|读书|考研/, '知识捕手','圣诞老人翻了翻你的笔记，决定明年再考','灵感'],
  [/摸鱼|躺|休息|放松|摆烂/, '松弛感大使','连雪花都跟你学会了慢慢落地','自在'],
  [/焦虑|内耗|压力|累|辛苦/, '逆风小勇士','你替明天操的心，够它给你补半个月假了','轻盈'],
  [/爱情|恋|喜欢|陪伴|朋友/, '人间小暖炉','你一出现，壁炉就申请提前下班','相逢'],
]
const wishes = [
  '愿你种下的小事悄悄长高，到年底，抬头就能摘到果子。',
  '愿你忙时有人搭把手，闲时有人陪你把一顿早饭吃到中午。',
  '愿迟到的惊喜找对门牌，连同这一年欠你的拥抱一起送到。',
  '愿你偶尔走错的小路，恰好通往一场期待已久的相遇。',
]

export function localFortune(words:string[], prize:number):Fortune {
  const [a,b,c] = words
  const theme = words.map(w=>themes.find(([pattern])=>pattern.test(w))).find(Boolean)
  const title = theme?.[1] ?? ['好运栽培师','冬日治愈官','惊喜收藏家','追光许愿师'][prize]
  const joke = theme?.[2] ?? '这份年度配方，连圣诞老人都要偷偷抄走一份'
  const message = '从「'+a+'」到「'+b+'」，还不忘「'+c+'」，'+joke+'。2027 年，'+wishes[prize]
  return { title, message, lucky:theme?.[3] ?? ['生长','暖意','惊喜','闪耀'][prize], score:86+Math.floor(Math.random()*15) }
}

export async function getFortune(words:string[], prize:number):Promise<Fortune> {
  if (__HAS_AI__) {
    try {
      const response = await fetch('/api/fortune',{method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify(words), signal:AbortSignal.timeout(7200)})
      if (response.ok) {
        const data = await response.json()
        const valid = (v:unknown,n:number) => typeof v==='string' && v.trim() && v.length<=n
        if (valid(data.title,10) && valid(data.message,110) && valid(data.lucky,6) &&
            Number.isInteger(data.score) && data.score>=0 && data.score<=100) return data
      }
    } catch { /* Offline, malformed or timed out. Keep the same ornament. */ }
  }
  return localFortune(words,prize)
}
