const INVITE_PARAM = "invite"
const TOKEN_PATTERN = /^[\w-]{1,100}$/

export const joinPath = (token: string) => `/join/${token}`

/** Reads the invite someone was opening before they had to sign in. */
export function inviteFrom(params: URLSearchParams): string | null {
  const token = params.get(INVITE_PARAM)
  // Checked because it becomes part of an address.
  return token && TOKEN_PATTERN.test(token) ? token : null
}

/** Adds the invite to a sign-in or sign-up address, so it isn't lost on the way. */
export const withInvite = (path: string, token: string | null) =>
  token ? `${path}?${new URLSearchParams({ [INVITE_PARAM]: token })}` : path
