/** Calendar days are explicit local dates, never timestamps. */
export function day(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !Number.isFinite(Date.parse(value)) ||
      new Date(value).toISOString().slice(0,10) !== value) {
    throw new RangeError('Expected a valid YYYY-MM-DD date')
  }
  return value
}

export function localDay(instant, timeZone) {
  if (!timeZone) throw new TypeError('Specify an IANA time zone')
  const parts = new Intl.DateTimeFormat('en-US', {
    year:'numeric', month:'2-digit', day:'2-digit', timeZone
  }).formatToParts(instant)
  const get = name => parts.find(p => p.type === name).value
  return day([get('year'),get('month'),get('day')].join('-'))
}

/** Replay in append order. Retry IDs are unique across the entire stream. */
export function replay(events, asOf) {
  day(asOf)
  const seen = new Map(), records = new Map()
  let last = ''
  for (const {id, ref, on, action, due = null} of events) {
    if (![id,ref].every(x => typeof x === 'string' && x.trim())) throw Error('Missing id or ref')
    const signature = JSON.stringify([ref,on,action,due])
    if (seen.has(id)) {
      if (seen.get(id) !== signature) throw Error('Conflicting event id')
      continue
    }
    seen.set(id, signature)
    if (day(on) < last) throw Error('Out-of-order event')
    last = on
    if (on > asOf) continue
    const old = records.get(ref)
    if (action === 'promise') {
      if (old) throw Error('Use a new ref for a new promise')
      if (day(due) < on) throw Error('Backdated promise')
      records.set(ref,{ref, original:due, due, changes:0})
    } else {
      if (!old || old.closed) throw Error('Expected an open promise')
      if (action === 'reschedule') {
        if (day(due) < on || due === old.due) throw Error('Invalid new date')
        old.due = due
        old.changes++
      } else if (action === 'paid' || action === 'cancel') {
        if (due !== null) throw Error('Closing needs no due date')
        old.closed = on
        old.status = action === 'paid' ? 'paid' : 'cancelled'
      } else throw Error('Unknown action')
    }
  }
  return [...records.values()].map(r => ({
    ...r, status:r.status ?? (r.due < asOf ? 'overdue' : r.due === asOf ? 'today' : 'upcoming')
  }))
}

export function review(events, asOf) {
  return replay(events,asOf).filter(r => !r.closed && r.due <= asOf)
    .sort((a,b) => a.due < b.due ? -1 : a.due > b.due ? 1 : 0)
}
