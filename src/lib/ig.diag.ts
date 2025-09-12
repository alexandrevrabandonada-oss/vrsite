import 'server-only'

const GRAPH_BASE = process.env.IG_GRAPH_BASE || 'https://graph.instagram.com'
const ACCESS_TOKEN = process.env.IG_ACCESS_TOKEN || ''
const USER_ID = process.env.IG_USER_ID || ''

export function creds(){
  return {
    has_token: !!ACCESS_TOKEN,
    has_user: !!USER_ID,
    base: GRAPH_BASE,
    user_id_truncated: USER_ID ? USER_ID.slice(0,4) + '...' + USER_ID.slice(-4) : ''
  }
}

export async function probeFeed(limit:number=1){
  const result:any = { tried:false, url:null, status:0, ok:false, error:null, body:null }
  if (!ACCESS_TOKEN || !USER_ID){
    result.error = 'missing_credentials'
    return result
  }
  try{
    const url = `${GRAPH_BASE}/${USER_ID}/media?fields=id,caption,media_url,permalink,timestamp&access_token=${ACCESS_TOKEN}&limit=${limit}`
    result.url = url
    result.tried = true
    const res = await fetch(url, { cache: 'no-store' })
    result.status = res.status
    result.ok = res.ok
    try { result.body = await res.json() } catch { result.body = null }
  }catch(e:any){
    result.error = String(e)
  }
  return result
}
