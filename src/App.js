import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import { AuthProvider } from './context/AuthContext';
import Login from './components/Login';
import SignUp from './components/SignUp';
import ProjectDashboard from './components/PROJECT_OWNER/ProjectDashboard';
import DashboardHome from './components/PROJECT_OWNER/DashboardHome';
import CreateProject from './components/PROJECT_OWNER/CreateProject';
import CreateIssue from './components/PROJECT_OWNER/CreateIssue';
import ViewIssue from './components/PROJECT_OWNER/ViewIssue';
import EditIssue from './components/PROJECT_OWNER/EditIssue';
import AssigneeDashboard from './components/ASSIGNEE/AssigneeDashboard';
import AssigneeViewIssue from './components/ASSIGNEE/AssigneeViewIssue';
import NotFoundRedirect from './components/NotFoundRedirect';

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/issues/:issueId" element={<ViewIssue />} />
            <Route path="/issues/:issueId/edit" element={<EditIssue />} />
            <Route path="/assignee" element={<AssigneeDashboard />} />
            <Route path="/assignee/issue/:issueId" element={<AssigneeViewIssue />} />

            <Route path="/" element={<ProjectDashboard />}>
              <Route index element={<DashboardHome />} />
              <Route path="create-project" element={<CreateProject />} />
              <Route path="create-issue" element={<CreateIssue />} />
            </Route>

            <Route path="*" element={<NotFoundRedirect />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
