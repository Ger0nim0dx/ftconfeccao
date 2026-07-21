import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import RecipeList from './pages/RecipeList'
import RecipeEditor from './pages/RecipeEditor'
import RecipePrint from './pages/RecipePrint'
import Ingredients from './pages/Ingredients'

export default function App() {
  return <BrowserRouter><Routes><Route element={<Layout/>}>
    <Route index element={<RecipeList/>}/>
    <Route path="fichas-tecnicas" element={<RecipeList/>}/>
    <Route path="fichas-tecnicas/:id" element={<RecipeEditor/>}/>
    <Route path="fichas-tecnicas/:id/imprimir" element={<RecipePrint/>}/>
    <Route path="ingredientes" element={<Ingredients/>}/>
  </Route></Routes></BrowserRouter>
}
