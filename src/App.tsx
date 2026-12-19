import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AppProvider } from './context/AppContext';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { MembersAreaPage } from './pages/MembersAreaPage';
import { MinutesPage } from './pages/MinutesPage';
import { RecipeDetailPage } from './pages/RecipeDetailPage';
import { RecipesPage } from './pages/RecipesPage';
import { ReviewDetailPage } from './pages/ReviewDetailPage';
import { ReviewsPage } from './pages/ReviewsPage';
import type { Ambito } from './types/domain';

function AmbitoShell() {
  const { ambitoParam } = useParams<{ ambitoParam: string }>();

  if (ambitoParam !== 'sev' && ambitoParam !== 'cad') {
    return <Navigate to="/sev" replace />;
  }

  const ambito: Ambito = ambitoParam;

  return (
    <AppProvider ambito={ambito}>
      <Layout />
    </AppProvider>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/sev" replace />} />

        <Route path="/:ambitoParam" element={<AmbitoShell />}>
          <Route index element={<HomePage />} />
          <Route path="resenas" element={<ReviewsPage />} />
          <Route path="resenas/:slug" element={<ReviewDetailPage />} />
          <Route path="recetas" element={<RecipesPage />} />
          <Route path="recetas/:slug" element={<RecipeDetailPage />} />
          <Route path="actas" element={<MinutesPage />} />
          <Route path="contacto" element={<ContactPage />} />
          <Route path="socios" element={<MembersAreaPage />} />
          <Route path="*" element={<Navigate to="." replace />} />
        </Route>

        <Route path="*" element={<Navigate to="/sev" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
