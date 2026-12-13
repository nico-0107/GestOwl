import { useEffect } from "react"

import { MyRouter } from "./router/MyRouter"
import { Spinner } from "./components/atomo/Spinner"
import { useTheme } from "./hook/useTheme"
import { useUserQuery } from "./hook/useUserQuery"
import { useAuth } from "./hook/useAuth"


function App() {
  const { session } = useAuth()
  const { data, isLoading: userLoading } = useUserQuery()
  const { setTheme } = useTheme()

  useEffect(() => {
    if (!data) return

    if (data.tema === '0') {
      setTheme('dark')
    } else if (data.tema === '1') {
      setTheme('light')
    }
  }, [data, setTheme])
  
  if (session && userLoading) {
    return (
      <div className="fixed inset-0 bg-bg-primary flex items-center justify-center">
        <Spinner />
      </div>
    )
  }

  return (
    <>
      <MyRouter />
    </>
  )
}

export default App
