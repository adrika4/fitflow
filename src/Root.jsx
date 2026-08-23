import { AppProvider } from './store/AppState.jsx'
import App from './App.jsx'

export default function Root() {
  return (
    <AppProvider>
      <App />
    </AppProvider>
  )
}
