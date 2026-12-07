import type { AgentUsage, UsageWindow } from '../../shared/model'
import { join } from 'node:path'
import { minimalUsageEnv, type Runner } from './providers'
const object=(v:unknown):Record<string,unknown>=>v!==null&&typeof v==='object'?v as Record<string,unknown>:{}
/**
 * `agy usage` é um comando da própria CLI: responde com num_turns 0 e nenhum token, então não gasta cota
 * (ao contrário de `agy -p /usage`). Verificado no agy 1.5.25.
 */
export async function queryAntigravityUsage(home:string,options:{run:Runner;timeoutMs:number}):Promise<AgentUsage>{
 try{
  return parseAntigravityUsage(await options.run('agy',['usage','--json'],{...minimalUsageEnv(),HOME:home,XDG_CONFIG_HOME:join(home,'.config')},[],v=>typeof object(v).status==='string',options.timeoutMs))
 }catch{return parseAntigravityUsage(null)}
}
/** Parse captured/test payloads only; this function never launches a CLI. */
export function parseAntigravityUsage(payload:unknown):AgentUsage{
 const base:AgentUsage={agent:'antigravity',source:'CLI Antigravity: /usage',providerId:'antigravity'}
 try{
  const response=object(payload)
  if(response.status!=='SUCCESS')throw new Error('query')
  const groups=object(object(response.command).data).groups
  if(!Array.isArray(groups))throw new Error('groups')
  const meters:NonNullable<AgentUsage['meters']>=[]
  for(const group of groups.slice(0,50)){
   const g=object(group);if(!Array.isArray(g.buckets)||typeof g.name!=='string')continue
   const windows:Array<UsageWindow&{name:string}>=[]
   for(const bucket of g.buckets.slice(0,20)){
    const b=object(bucket),fraction=b.remaining_fraction
    if(typeof fraction!=='number'||!Number.isFinite(fraction)||fraction<0||fraction>1)continue
    windows.push({name:typeof b.window==='string'?b.window.slice(0,100):'',usedPercent:(1-fraction)*100,resetsAt:typeof b.reset_time==='string'&&Date.parse(b.reset_time)>0?b.reset_time:null})
   }
   if(windows.length)meters.push({name:g.name.slice(0,120),windows})
  }
  if(!meters.length)throw new Error('empty')
  // The compact ring uses the most consumed model group's windows; all groups remain available in the snapshot.
  const windows=meters.reduce((best,m)=>Math.max(...m.windows.map(w=>w.usedPercent))>Math.max(...best.map(w=>w.usedPercent))?m.windows:best,meters[0]!.windows)
  const weekly=windows.find(w=>w.name==='weekly'||w.name==='7d'),session=windows.find(w=>w!==weekly)
  return {...base,meters,...(session?{session}:{}),...(weekly?{weekly}:{}),readAt:new Date().toISOString()}
 }catch{return {...base,error:'Não foi possível consultar o Antigravity; confira a CLI e o login.'}}
}
