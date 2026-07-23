import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AccessGate from './components/AccessGate'
import Layout from './components/Layout'
import Backup from './pages/Backup'
import Ingredients from './pages/Ingredients'
import RecipeEditor from './pages/RecipeEditor'
import RecipeList from './pages/RecipeList'
import RecipePrint from './pages/RecipePrint'

export default function App() {
  return (
    <AccessGate>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route
              index
              element={<RecipeList />}
            />

            <Route
              path="fichas-tecnicas"
              element={<RecipeList />}
            />

            <Route
              path="fichas-tecnicas/:id"
              element={<RecipeEditor />}
            />

            <Route
              path="fichas-tecnicas/:id/imprimir"
              element={<RecipePrint />}
            />

            <Route
              path="ingredientes"
              element={<Ingredients />}
            />

            <Route
              path="copias-seguranca"
              element={<Backup />}
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AccessGate>
  )
}