import { NavLink, Route, Routes } from 'react-router-dom';
import LeadWizardPage from './pages/LeadWizardPage.jsx';
import ProposalPreviewPage from './pages/ProposalPreviewPage.jsx';
import AdminSettingsPage from './pages/AdminSettingsPage.jsx';

const App = () => (
  <div className="layout">
    <aside className="sidebar">
      <h1>Solar SaaS</h1>
      <nav>
        <NavLink to="/" end>Lead Wizard</NavLink>
        <NavLink to="/proposal">Proposal Preview</NavLink>
        <NavLink to="/admin">Admin Panel</NavLink>
      </nav>
    </aside>
    <main className="content">
      <Routes>
        <Route path="/" element={<LeadWizardPage />} />
        <Route path="/proposal" element={<ProposalPreviewPage />} />
        <Route path="/admin" element={<AdminSettingsPage />} />
      </Routes>
    </main>
  </div>
);

export default App;
