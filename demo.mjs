import {review} from './index.mjs'
const events = [
  {id:'1',ref:'A',on:'2026-03-01',action:'promise',due:'2026-03-05'},
  {id:'2',ref:'B',on:'2026-03-02',action:'promise',due:'2026-03-06'},
  {id:'3',ref:'A',on:'2026-03-04',action:'reschedule',due:'2026-03-09'},
  {id:'4',ref:'B',on:'2026-03-06',action:'paid'}
]
for (const date of ['2026-03-05','2026-03-06','2026-03-09','2026-03-10']) {
  console.log(date, review(events,date))
}
