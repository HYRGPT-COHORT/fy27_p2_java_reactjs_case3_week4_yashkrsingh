import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "../../styles/PROJECT_OWNER/ProjectDashboard.css";
import { useAuth } from "../../context/AuthContext";
import {
  getIssuesByProject,
  getProjectsByOwner,
} from "../../services/projectOwnerService";
import { getAllUsers } from "../../services/user-service/UserService";

const ISSUE_STATUSES = ["To_Do", "Development", "Testing", "Completed"];

const matchesSearch = (issue, term) => {
  const query = term.trim();
  if (!query) return true;

  const haystack = `${issue.summary ?? ""} ${issue.description ?? ""}`;

  try {
    return new RegExp(query, "i").test(haystack);
  } catch {
    return haystack.toLowerCase().includes(query.toLowerCase());
  }
};

function ProjectDashboard({ initialProjects = [] }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [projects, setProjects] = useState(initialProjects);
  const [issues, setIssues] = useState([]);
  const [visibleIssues, setVisibleIssues] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [assigneeUsers, setAssigneeUsers] = useState([]);

  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const selectedProject = projects.find(
    (project) => String(project.projectId) === String(selectedProjectId)
  );

  const totalIssues = issues.length;

  useEffect(() => {
    let isMounted = true;

    const loadAssignees = async () => {
      try {
        const users = await getAllUsers();
        const userList = Array.isArray(users) ? users : users?.users;

        if (isMounted && Array.isArray(userList)) {
          setAssigneeUsers(userList.filter((candidate) => candidate.role === "ASSIGNEE"));
        }
      } catch {
        if (isMounted) {
          setFormError("Unable to load assignees. Please try again.");
        }
      }
    };

    loadAssignees();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user?.userId) return;

    let isMounted = true;

    const loadProjects = async () => {
      try {
        const projectResponse = await getProjectsByOwner(user.userId);

        if (isMounted) {
          const projectData = Array.isArray(projectResponse)
            ? projectResponse
            : projectResponse?.projects;

          if (Array.isArray(projectData)) {
            setProjects(projectData);
          }
        }
      } catch {
        if (isMounted) {
          setFormError("Unable to load projects. Please try again.");
        }
      }
    };

    loadProjects();

    return () => {
      isMounted = false;
    };
  }, [user?.userId]);

  useEffect(() => {
    if (projects.length === 0) {
      setSelectedProjectId(null);
      return;
    }

    const selectedExists = projects.some(
      (project) => String(project.projectId) === String(selectedProjectId)
    );

    if (!selectedExists) {
      setSelectedProjectId(projects[0].projectId);
    }
  }, [projects, selectedProjectId]);

  useEffect(() => {
    if (!selectedProjectId) {
      setIssues([]);
      return;
    }

    let isMounted = true;
    setIssues([]);

    const loadIssues = async () => {
      try {
        const issueResponse = await getIssuesByProject(selectedProjectId);
        const issueData = Array.isArray(issueResponse)
          ? issueResponse
          : issueResponse?.issues;

        if (isMounted) {
          setIssues(Array.isArray(issueData) ? issueData : []);
        }
      } catch {
        if (isMounted) {
          setIssues([]);
          setFormError("Unable to load issues. Please try again.");
        }
      }
    };

    loadIssues();

    return () => {
      isMounted = false;
    };
  }, [selectedProjectId]);

  useEffect(() => {
    const filtered = issues.filter((issue) => {
      const matchesPriority =
        priorityFilter === "All" || issue.priority === priorityFilter;
      const matchesAssignee =
        assigneeFilter === "All" || String(issue.assignee) === String(assigneeFilter);

      return matchesPriority && matchesAssignee && matchesSearch(issue, searchTerm);
    });

    setVisibleIssues(filtered);
  }, [issues, assigneeFilter, priorityFilter, searchTerm]);

  const handleProjectCreated = (newProject) => {
    setProjects((currentProjects) => [newProject, ...currentProjects]);
    setSelectedProjectId(newProject.projectId);
    setFormError("");
    setNotice(`Project "${newProject.projectName}" was created.`);
    navigate("/");
  };

  const handleIssueCreated = (newIssue) => {
    setIssues((currentIssues) =>
      String(selectedProjectId) === String(newIssue.project)
        ? [newIssue, ...currentIssues]
        : currentIssues
    );

    setSelectedProjectId(newIssue.project);
    setFormError("");
    setNotice(`Issue "${newIssue.summary}" was added.`);
    navigate("/");
  };

  const groupedIssues = ISSUE_STATUSES.reduce((accumulator, status) => {
    accumulator[status] = visibleIssues.filter((issue) => issue.status === status);
    return accumulator;
  }, {});

  useEffect(() => {
    if (!user) {
      navigate("/login");
    } else if (user.role === "ASSIGNEE") {
      navigate("/assignee");
    }
  }, [user, navigate]);

  if (!user || user.role === "ASSIGNEE") {
    return null;
  }

  const outletContext = {
    projects,
    totalIssues,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    user,
    assigneeOptions: assigneeUsers,
    assigneeFilter,
    setAssigneeFilter,
    priorityFilter,
    setPriorityFilter,
    groupedIssues,
    issueStatuses: ISSUE_STATUSES,
    formError,
    onProjectCreated: handleProjectCreated,
    onIssueCreated: handleIssueCreated,
  };

  return (
    <div className="dashboard d-flex min-vh-100">
      <aside className="sidebar p-4">
        <h2 className="brand">Project Owner</h2>

        <div className="profile">
          <div className="avatar">
            {user.name
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <strong>{user.name}</strong>
          <span>{user.email}</span>

          <div className="sidebar-stats">
            <div>
              <strong>{projects.length}</strong>
              <span>Projects Created</span>
            </div>
            <div>
              <strong>{totalIssues}</strong>
              <span>Issues Created</span>
            </div>
          </div>
        </div>

        <nav className="navigation nav flex-column gap-2">
          {[
            ["/", "Project Dashboard"],
            ["/create-project", "Create Project"],
            ["/create-issue", "Create Issue"],
          ].map(([to, label]) => (
            <NavLink
              className={({ isActive }) => `nav-link text-start ${isActive ? "active" : ""}`}
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setNotice("")}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <button className="logout-button btn btn-outline-success w-100" onClick={logout}>
          Logout
        </button>
      </aside>

      <main className="main-content flex-grow-1">
        <header className="header d-flex align-items-center justify-content-between gap-3 p-3 border-bottom bg-white">
          <input
            className="search-input form-control"
            aria-label="Search projects and issues"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search issues by summary or description"
          />
          <h1>Issue Tracking System</h1>
        </header>

        <section className="content p-4">
          {notice && <div className="notice alert alert-success">{notice}</div>}
          <Outlet context={outletContext} />
        </section>
      </main>
    </div>
  );
}

export default ProjectDashboard;
