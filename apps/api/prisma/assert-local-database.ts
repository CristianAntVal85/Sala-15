const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

// The seed writes fake films and an admin account: it must never reach a real database.
export function assertLocalDatabase(databaseUrl: string | undefined): void {
  const url = URL.parse(databaseUrl ?? '');

  // PostgreSQL lets a "host" query parameter override the one in the URL.
  if (
    !url ||
    !LOCAL_HOSTS.includes(url.hostname) ||
    url.searchParams.has('host')
  ) {
    // The URL is left out on purpose: it carries the password.
    throw new Error(
      'The seed only runs against a local database: check DATABASE_URL.',
    );
  }
}
