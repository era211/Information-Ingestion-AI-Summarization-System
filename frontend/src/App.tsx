import React, { useEffect, useState } from 'react';
import { Layout, message } from 'antd';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AppHeader from './components/Layout/Header';
import AppSidebar from './components/Layout/Sidebar';
import HomePage from './pages/HomePage';
import ContentDetailPage from './pages/ContentDetailPage';
import AddContentPage from './pages/AddContentPage';
import ClustersPage from './pages/ClustersPage';
import SummariesPage from './pages/SummariesPage';
import TagsPage from './pages/TagsPage';
import KeywordSearchPage from './pages/KeywordSearchPage';
import SettingsPage from './pages/SettingsPage';
import api from './api';

const { Content } = Layout;

const App: React.FC = () => {
  const [stats, setStats] = useState({
    contents: 0,
    clusters: 0,
    summaries: 0
  });

  const fetchStats = async () => {
    try {
      const [contentsRes, clustersRes, summariesRes] = await Promise.all([
        api.contents.getAll(0, 1),
        api.clusters.getAll(0, 1),
        api.summaries.getAll(0, 1)
      ]);
      
      setStats({
        contents: contentsRes.data.length,
        clusters: clustersRes.data.length,
        summaries: summariesRes.data.length
      });
    } catch (error) {
      // Ignore error for stats
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <Router>
      <Layout style={{ minHeight: '100vh' }}>
        <AppHeader />
        <Layout>
          <AppSidebar stats={stats} />
          <Layout style={{ padding: '0 24px 24px' }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/search" element={<KeywordSearchPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/content/:id" element={<ContentDetailPage />} />
              <Route path="/add-content" element={<AddContentPage />} />
              <Route path="/clusters" element={<ClustersPage />} />
              <Route path="/summaries" element={<SummariesPage />} />
              <Route path="/tags" element={<TagsPage />} />
            </Routes>
          </Layout>
        </Layout>
      </Layout>
    </Router>
  );
};

export default App;
