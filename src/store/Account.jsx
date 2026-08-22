import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { activeUser, clearActive, hasRealCrypto, listUsers, setActive } from '../services/accounts.js'

/**
 * WHO IS SIGNED IN — one tiny context, deliberately separate from the app store.
 *
 * It sits ABOVE <AppProvider> rather than inside it, for one structural reason:
 * the app store's whole job is to load and mirror one person's data, and the
 * account decides *which* person. Nesting it the other way round would mean the
 * store had to reload itself mid-life when somebody signed out, and a reducer
 * that swaps its own storage key underneath a running effect is exactly the
 * kind of thing that half-writes one account's day into another account's key.
 *
 * So instead: src/Root.jsx mounts <AppProvider key={account.id}>. Changing
 * account changes the key, React unmounts the old provider and mounts a new
 * one, and load() runs cleanly against the new storage key. No migration path,
 * no re-entrancy, nothing to get subtly wrong.
 *
 * Nothing sensitive passes through here. `account` is { id, name, createdAt,
 * algo } — the salt and the derived digest never leave services/accounts.js.
 */

const Ctx = createContext(null)

export function AccountProvider({ children }) {
  const [book, setBook] = useState(() => ({ account: activeUser(), users: listUsers() }))

  /** Sign in as somebody. createAccount/authenticate have already checked. */
  const enter = useCallback((user) => {
    setActive(user.id)
    setBook({ account: user, users: listUsers() })
  }, [])

  const leave = useCallback(() => {
    clearActive()
    setBook({ account: null, users: listUsers() })
  }, [])

  /** Re-read after something outside React changed the list (e.g. forget). */
  const refresh = useCallback(() => {
    setBook({ account: activeUser(), users: listUsers() })
  }, [])

  const value = useMemo(
    () => ({ ...book, enter, leave, refresh, realCrypto: hasRealCrypto() }),
    [book, enter, leave, refresh]
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAccount() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAccount must be used inside <AccountProvider>')
  return ctx
}
