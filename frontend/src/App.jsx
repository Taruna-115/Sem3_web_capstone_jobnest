import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Protected } from './auth';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import { Login, Register } from './pages/AuthPages';
import CandidateDashboard from './pages/CandidateDashboard';
import CandidateProfile from './pages/CandidateProfile';
import MyApplications from './pages/MyApplications';
import EmployerDashboard from './pages/EmployerDashboard';
import CompanyProfile from './pages/CompanyProfile';
import JobForm from './pages/JobForm';
import Applicants from './pages/Applicants';
import ApplicantDetail from './pages/ApplicantDetail';
import Admin from './pages/Admin';
import Notifications from './pages/Notifications';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const C = ['candidate'], E = ['employer'];
  return (
    <>
      <div className="bg-blobs" aria-hidden="true" />
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/candidate" element={<Protected roles={C}><CandidateDashboard /></Protected>} />
          <Route path="/candidate/profile" element={<Protected roles={C}><CandidateProfile /></Protected>} />
          <Route path="/candidate/applications" element={<Protected roles={C}><MyApplications /></Protected>} />
          <Route path="/employer" element={<Protected roles={E}><EmployerDashboard /></Protected>} />
          <Route path="/employer/company" element={<Protected roles={E}><CompanyProfile /></Protected>} />
          <Route path="/employer/jobs/new" element={<Protected roles={E}><JobForm /></Protected>} />
          <Route path="/employer/jobs/:id/edit" element={<Protected roles={E}><JobForm /></Protected>} />
          <Route path="/employer/jobs/:id/applicants" element={<Protected roles={E}><Applicants /></Protected>} />
          <Route path="/employer/applications/:id" element={<Protected roles={E}><ApplicantDetail /></Protected>} />
          <Route path="/admin" element={<Protected roles={['admin']}><Admin /></Protected>} />
          <Route path="/notifications" element={<Protected><Notifications /></Protected>} />
          <Route path="*" element={<div className="empty"><h2>Page not found</h2><a className="btn" href="/">Back to home</a></div>} />
        </Routes>
      </main>
      <footer className="footer">🪺 JobNest · Find the work that fits you</footer>
    </>
  );
}
