# Promise Dates

A dependency-free JavaScript library for a small shop's daily repayment follow-up list. Record an agreed date, change it without losing the original, and remove paid or cancelled items from review. The caller controls the calendar day.

This is a new, AI-assisted implementation of the Promise Dates concept. It has no original prototype data, payment processing, automatic messages, credit scoring or customer database.

## Try it

Use Node.js 24.13+ or 26. No install step.

    npm test
    npm run demo

The fictional demo moves A from March 5 to March 9 and records payment for B on March 6. March 5 and 6 have empty queues. A appears on March 9 as today and on March 10 as overdue.

## Embed it

~~~js
import { review, localDay } from './index.mjs'

const events = [
  { id: 'e1', ref: 'A', action: 'promise', on: '2026-03-01', due: '2026-03-05' },
  { id: 'e2', ref: 'A', action: 'reschedule', on: '2026-03-04', due: '2026-03-09' }
]
const today = localDay(new Date('2026-03-08T19:00:00Z'), 'Asia/Kolkata')
console.log(review(events, today)) // A is due today
~~~

## Contract

- Pass events in chronological order by on, preserving input order within each day. All dates are YYYY-MM-DD. Use opaque references instead of contact details.
- Each id identifies one event. Identical retries are ignored. Conflicting IDs throw. Each ref represents one promise and cannot be reused after closure.
- promise and reschedule require a due date on or after the event day. paid and cancel close the record. Partial payments are outside this version.
- replay(events, asOf) returns all states through that day. review returns open records due that day or earlier, oldest due first. This is a daily snapshot, not an intraday audit log.
- Storage, consent, access control and reconciliation belong to the host application. Keep test cases fictional.

## Contributing

Please include a minimal event sequence and expected snapshot in bug reports. Good next steps include generated invariant tests, a read-only CSV importer with row errors and localized date displays. Run npm test before submitting. MIT license.
