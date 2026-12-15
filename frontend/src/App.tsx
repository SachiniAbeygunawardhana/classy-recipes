import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import CategoryPage from './pages/CategoryPage'
import SearchPage from './pages/SearchPage'
import RecipePage from './pages/RecipePage'
import NotFoundPage from './pages/NotFoundPage'
import LoginPage from './pages/LoginPage'
import EditRecipePage from './pages/EditRecipePage'
import ToCheckPage from './pages/ToCheckPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="category/:path" element={<CategoryPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="recipes/:slug" element={<RecipePage />} />
        <Route path="recipes/:slug/edit" element={<EditRecipePage />} />
        <Route path="new" element={<EditRecipePage />} />
        <Route path="to-check" element={<ToCheckPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
