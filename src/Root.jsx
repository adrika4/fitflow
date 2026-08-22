import { AccountProvider, useAccount } from './store/Account.jsx'
import { AppProvider } from './store/AppState.jsx'
import App from './App.jsx'
import SignIn from './pages/SignIn.jsx'

/**
 * THE GATE, and the only place the two stores meet.
 *
 * Above: who is signed in (src/store/Account.jsx).
 * Below: that person's data (src/store/AppState.jsx).
 *
 * The `key` is the load-bearing part. AppProvider reads localStorage once, on
 * mount, and mirrors itself back on every change; handing it a new storage key
 * while it was already running would mean a live reducer and a live effect
 * pointed at two different accounts for at least one commit, which is how one
 * person's day ends up written into another person's key. Keying it by account
 * id makes React throw the old provider away and mount a fresh one instead, so
 * load() runs exactly once per account, from a clean start, every time.
 *
 * Note that the router is ABOVE this, deliberately. Somebody who bookmarked
 * /predict and comes back a week later gets the sign-in screen and then lands
 * on /predict, rather than being bounced to a dashboard and having to find it
 * again.
 */
function Gate() {
  const { account } = useAccount()

  if (!account) return <SignIn />

  return (
    <AppProvider key={account.id} scope={account.id} hintName={account.name}>
      <App />
    </AppProvider>
  )
}

export default function Root() {
  return (
    <AccountProvider>
      <Gate />
    </AccountProvider>
  )
}
