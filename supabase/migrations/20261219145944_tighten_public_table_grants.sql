-- Remove direct table access from unauthenticated clients.
revoke all privileges on all tables in schema public from anon;

-- Authenticated app users retain normal row operations; RLS remains the
-- row-level authorization boundary. Remove powerful table-level privileges
-- that are not required by the application.
revoke truncate, references, trigger, maintain on all tables in schema public from authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
