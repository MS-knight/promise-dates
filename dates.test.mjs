import test from 'node:test'
import assert from 'node:assert/strict'
import {day,localDay,replay,review} from './index.mjs'
const first={id:'1',ref:'A',on:'2024-02-20',action:'promise',due:'2024-02-29'}
const next={...first,id:'2',action:'reschedule',on:'2024-02-28',due:'2024-03-01'}
test('calendar validation',()=>{
  for(const bad of ['2023-02-29','2024-02-30','2024-04-31','2024-1-1',null])assert.throws(()=>day(bad))
  assert.equal(day(first.due),first.due)
})
test('same instant, different business dates',()=>{
  const at=new Date('2024-03-10T19:00:00Z')
  assert.equal(localDay(at,'Asia/Kolkata'),'2024-03-11')
  assert.equal(localDay(at,'America/New_York'),'2024-03-10')
})
test('historical replay and retries',()=>{
  const log=[first,next,first,next]
  assert.equal(replay(log,first.on)[0].due,first.due)
  assert.deepEqual(review(log,first.due),[])
  assert.deepEqual(review(log,next.due),[{ref:'A',original:first.due,due:next.due,changes:1,status:'today'}])
  assert.equal(review(log,'2024-03-02')[0].status,'overdue')
})
test('conflicts and invalid transitions fail',()=>{
  for(const log of [[next],[first,{...first,ref:'B'}],[first,{...next,on:'2024-02-01'}],[first,{...next,action:'send'}]])assert.throws(()=>replay(log,next.due))
})
for(const action of ['paid','cancel'])test(action+' removes reminders immediately',()=>{
  const log=[first,{id:'3',ref:'A',on:first.due,action}]
  assert.deepEqual(review(log,first.due),[])
  assert.throws(()=>replay([...log,{...next,on:first.due}],next.due))
})
