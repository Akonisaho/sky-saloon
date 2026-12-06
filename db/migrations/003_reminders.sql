-- Remember which emails the daily job has already sent, so nobody gets the same one twice.
alter table bookings
  add column reminded_at       timestamptz,   -- "see you tomorrow" reminder
  add column expiry_emailed_at timestamptz;   -- "your held time was released" notice
