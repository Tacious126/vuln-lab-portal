// A simulated backend. In a real app this logic runs on the server.
// Each handler returns { status, body } like an HTTP response.
import { EMPLOYEES } from '../data/users';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// GET /api/employees/:id
// secure = false: VULNERABLE. Returns any record the caller asks for.
// secure = true:  FIXED. Checks that the logged-in user owns the record.
export async function getEmployee(id, session, { secure }) {
  await delay(250); // feel like a network call

  const employee = EMPLOYEES[id];

  if (secure) {
    const isOwner = Number(id) === session.userId;
    const isAdmin = session.role === 'admin';
    if (!isOwner && !isAdmin) {
      // Same response whether or not the record exists,
      // so attackers can't use it to discover valid IDs.
      return { status: 403, body: { error: 'Forbidden' } };
    }
  }

  if (!employee) return { status: 404, body: { error: 'Employee not found' } };
  return { status: 200, body: employee };
}

// Very small router for the in-page API console.
export async function handleRequest(method, path, session, opts) {
  const match = path.trim().match(/^\/api\/employees\/(\d+)\/?$/);
  if (method !== 'GET') return { status: 405, body: { error: 'Method not allowed' } };
  if (!match) return { status: 404, body: { error: 'No such endpoint' } };
  return getEmployee(Number(match[1]), session, opts);
}
