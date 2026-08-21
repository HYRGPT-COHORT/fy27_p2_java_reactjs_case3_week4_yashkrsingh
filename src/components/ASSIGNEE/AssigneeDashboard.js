import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/PROJECT_OWNER/ProjectDashboard.css";
import "../../styles/ASSIGNEE/AssigneeDashboard.css";
import { useAuth } from "../../context/AuthContext";
import { getIssuesByAssignee } from "../../services/issue-service/IssueService";

const ISSUE_STATUSES = ["To_Do", "Development", "Testing", "Completed"];

const STATUS_MODIFIERS = {
  To_Do: "assignee-status-column--todo",
  Development: "assignee-status-column--development",
  Testing: "assignee-status-column--testing",
  Completed: "assignee-status-column--completed",
};

const toDisplayDate = (isoDate) => {
  if (!isoDate) return "--";

  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return "--";

  return `${day}-${month}-${year}`;
};

const matchesSearch = (issue, term) => {
  const query = term.trim().toLowerCase();
  if (!query) return true;

  const haystack = `${issue.summary ?? ""} ${issue.description ?? ""}`.toLowerCase();
  return haystack.includes(query);
};

function AssigneeDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [issues, setIssues] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      navigate("/login");
    } else if (user.role !== "ASSIGNEE") {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!user?.userId) return;

    let isMounted = true;

    const loadIssues = async () => {
      try {
        const response = await getIssuesByAssignee(user.userId);
        const issueData = Array.isArray(response) ? response : response?.issues;

        if (isMounted) {
          setIssues(Array.isArray(issueData) ? issueData : []);
        }
      } catch {
        if (isMounted) {
          setError("Unable to load your issues. Please try again.");
        }
      }
    };

    loadIssues();

    return () => {
      isMounted = false;
    };
  }, [user?.userId]);

  if (!user || user.role !== "ASSIGNEE") {
    return null;
  }

  const visibleIssues = issues.filter((issue) => matchesSearch(issue, searchTerm));

  const groupedIssues = ISSUE_STATUSES.reduce((accumulator, status) => {
    accumulator[status] = visibleIssues.filter((issue) => issue.status === status);
    return accumulator;
  }, {});

  return (
    <div className="dashboard d-flex min-vh-100">
      <aside className="sidebar p-4">
        <h2 className="brand">Assignee</h2>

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
              <strong>{issues.length}</strong>
              <span>Issues Assigned</span>
            </div>
          </div>
        </div>

        <button className="logout-button btn btn-outline-success w-100" onClick={logout}>
          Logout
        </button>
      </aside>

      <main className="main-content flex-grow-1">
        <header className="header d-flex align-items-center justify-content-between gap-3 p-3 border-bottom bg-white assignee-dashboard-header">
          <input
            className="search-input form-control"
            aria-label="Search issues"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search issue by summary or description"
          />
          <h1>Issue Tracking System</h1>
        </header>

        <section className="content p-4">
          {error && <div className="alert alert-danger">{error}</div>}

          <section className="status-board row g-3">
            {ISSUE_STATUSES.map((status) => (
              <div className="col-xl-3 col-lg-6" key={status}>
                <div className={`status-column card h-100 assignee-status-column ${STATUS_MODIFIERS[status]}`}>
                  <header className="status-column-header">
                    <h2>{status}</h2>
                    <span>{groupedIssues[status].length}</span>
                  </header>

                  <div className="status-column-body">
                    {groupedIssues[status].length === 0 ? (
                      <p className="status-empty">No issues</p>
                    ) : (
                      groupedIssues[status].map((issue) => (
                        <Link className="issue-card assignee-issue-card" key={issue.issueId} to={`/assignee/issue/${issue.issueId}`}>
                          <p className="issue-id">Id: {issue.issueId}</p>
                          <h3>{issue.summary}</h3>
                          <p>{issue.description || "No description provided."}</p>

                          <div className="issue-card-meta">
                            <span>{toDisplayDate(issue.createdOn)}</span>
                            <span
                              className={`priority-badge badge text-bg-${issue.priority.toLowerCase() === "high" ? "danger" : issue.priority.toLowerCase() === "low" ? "success" : "warning"}`}
                            >
                              {issue.priority}
                            </span>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ))}
          </section>
        </section>
      </main>
    </div>
  );
}

export default AssigneeDashboard;
