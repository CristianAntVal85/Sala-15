// Contracts shared by the API and the client. Types only: nothing here exists at runtime,
// so always import it with `import type`.

export interface HealthResponse {
  status: 'ok';
}
