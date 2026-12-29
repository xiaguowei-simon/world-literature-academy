import React from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { ReaderProvider } from './context/ReaderContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { BooksPage } from './pages/BooksPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { TimelinePage } from './pages/TimelinePage';
import { AuthorsPage } from './pages/AuthorsPage';
import { MovementsPage } from './pages/MovementsPage';
import { ReadingListsPage } from './pages/ReadingListsPage';
import { ComparePage } from './pages/ComparePage';
import { DiaryPage } from './pages/DiaryPage';
import { SearchPage } from './pages/SearchPage';

export const App: React.FC = () => {
  return (
    <ReaderProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/books" element={<BooksPage />} />
            <Route path="/book/:id" element={<BookDetailPage />} />
            <Route path="/timeline" element={<TimelinePage />} />
            <Route path="/authors" element={<AuthorsPage />} />
            <Route path="/authors/:authorId" element={<AuthorsPage />} />
            <Route path="/movements" element={<MovementsPage />} />
            <Route path="/lists" element={<ReadingListsPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/diary" element={<DiaryPage />} />
            <Route path="/search" element={<SearchPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </ReaderProvider>
  );
};

export default App;
