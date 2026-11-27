export interface CloudSyncConfig {
  gistId: string;
  githubToken: string;
  autoSync: boolean;
}

const GIST_FILENAME = 'kate-law-2029-state.json';

export async function createPrivateCloudSyncGist(
  githubToken: string,
  initialState: Record<string, unknown>
): Promise<{ gistId: string; htmlUrl: string }> {
  const res = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${githubToken.trim()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      description:
        'Kate Vickers - Class of 2029 Law School Choice Dashboard Cloud Sync State',
      public: false,
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(
            { ...initialState, updatedAt: new Date().toISOString() },
            null,
            2
          ),
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub Gist creation failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return { gistId: data.id, htmlUrl: data.html_url };
}

export async function pullCloudSyncGist(
  gistId: string,
  githubToken?: string
): Promise<Record<string, unknown> | null> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (githubToken?.trim()) {
    headers.Authorization = `Bearer ${githubToken.trim()}`;
  }

  const res = await fetch(
    `https://api.github.com/gists/${encodeURIComponent(gistId.trim())}`,
    {
      method: 'GET',
      headers,
      cache: 'no-store',
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch Cloud Sync Gist (${res.status})`);
  }

  const data = await res.json();
  const fileObj =
    data.files?.[GIST_FILENAME] || Object.values(data.files || {})[0];
  if (!fileObj || typeof (fileObj as { content?: string }).content !== 'string') {
    return null;
  }

  return JSON.parse((fileObj as { content: string }).content);
}

export async function pushCloudSyncGist(
  gistId: string,
  githubToken: string,
  statePayload: Record<string, unknown>
): Promise<void> {
  const res = await fetch(
    `https://api.github.com/gists/${encodeURIComponent(gistId.trim())}`,
    {
      method: 'PATCH',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${githubToken.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        files: {
          [GIST_FILENAME]: {
            content: JSON.stringify(
              { ...statePayload, updatedAt: new Date().toISOString() },
              null,
              2
            ),
          },
        },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to push Cloud Sync Gist (${res.status})`);
  }
}
