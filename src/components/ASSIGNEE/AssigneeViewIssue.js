import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getIssueById, updateIssue } from "../../services/issue-service/IssueService";
import { getProjectById } from "../../services/projectOwnerService";
import { getAllUsers } from "../../services/user-service/UserService";
import "../../styles/PROJECT_OWNER/ProjectDashboard.css";
import "../../styles/ASSIGNEE/AssigneeViewIssue.css";

const ISSUE_STATUSES = ["To_Do", "Development", "Testing", "Completed"];

const toDisplayDate = (isoDate) => {
  if (!isoDate) return "--";

  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return "--";

  return `${day}-${month}-${year}`;
};

const priorityTone = (priority) => {
  const value = priority?.toLowerCase();
  if (value === "high") return "danger";
  if (value === "low") return "success";
  return "warning";
};

function AssigneeViewIssue() {
  const { issueId } = useParams();
  const [issue, setIssue] = useState(null);
  const [status, setStatus] = useState("");
  const [projectName, setProjectName] = useState("");
  const [createdByName, setCreatedByName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadIssue = async () => {
      try {
        const response = await getIssueById(issueId);

        if (isMounted) {
          setIssue(response);
          setStatus(response.status);
        }
      } catch {
        if (isMounted) {
          setError("Unable to load this issue. Please try again.");
        }
      }
    };

    loadIssue();

    return () => {
      isMounted = false;
    };
  }, [issueId]);

  useEffect(() => {
    if (!issue) return;

    let isMounted = true;

    const loadNames = async () => {
      try {
        const [project, users] = await Promise.all([
          getProjectById(issue.project),
          getAllUsers(),
        ]);

        if (isMounted) {
          setProjectName(project?.projectName ?? "");

          const userList = Array.isArray(users) ? users : users?.users;
          const creator = userList?.find(
            (candidate) => String(candidate.userId) === String(issue.createdBy)
          );
          setCreatedByName(creator?.name ?? "");
        }
      } catch {
        // Non-critical: fall back to showing raw ids if names can't be resolved.
      }
    };

    loadNames();

    return () => {
      isMounted = false;
    };
  }, [issue]);

  const handleSave = async () => {
    setError("");

    try {
      const updated = await updateIssue(issueId, {
        ...issue,
        status,
        lastUpdated: new Date().toISOString().slice(0, 10),
      });
      setIssue(updated);
    } catch {
      setError("Unable to update the status. Please try again.");
    }
  };

  return (
    <div className="assignee-issue-page">
      <div className="assignee-issue-shell">
        <Link className="btn btn-outline-success assignee-issue-back mb-4" to="/assignee">
          &larr; Back to Dashboard
        </Link>

        {error && <div className="alert alert-danger">{error}</div>}

        {!error && !issue && (
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )}

        {issue && (
          <div className="assignee-issue-card card">
            <div className="assignee-issue-hero">
              <span className="assignee-issue-eyebrow">Issue #{issue.issueId}</span>

              <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap">
                <h1 className="assignee-issue-title">{issue.summary}</h1>
                <span
                  className={`badge rounded-pill text-bg-${priorityTone(issue.priority)} assignee-issue-priority`}
                >
                  {issue.priority} priority
                </span>
              </div>

              <div className="d-flex flex-wrap gap-2 mt-3">
                <span className="badge rounded-pill text-bg-light assignee-issue-chip">
                  {issue.status}
                </span>
                <span className="badge rounded-pill text-bg-light assignee-issue-chip">
                  {issue.type}
                </span>
                {issue.tags && (
                  <span className="badge rounded-pill text-bg-light assignee-issue-chip">
                    #{issue.tags}
                  </span>
                )}
              </div>
            </div>

            <div className="card-body p-4 p-md-5">
              <p className="assignee-issue-description">
                {issue.description || "No description provided."}
              </p>

              <div className="row g-3">
                <div className="col-6 col-lg-3">
                  <div className="assignee-meta-tile">
                    <span className="assignee-meta-label">Story Points</span>
                    <strong className="assignee-meta-value">{issue.storyPoint ?? "--"}</strong>
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <div className="assignee-meta-tile">
                    <span className="assignee-meta-label">Sprint</span>
                    <strong className="assignee-meta-value">{issue.sprint || "--"}</strong>
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <div className="assignee-meta-tile">
                    <span className="assignee-meta-label">Project</span>
                    <strong className="assignee-meta-value">{projectName || issue.project || "--"}</strong>
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <div className="assignee-meta-tile">
                    <span className="assignee-meta-label">Created By</span>
                    <strong className="assignee-meta-value">{createdByName || issue.createdBy || "--"}</strong>
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <div className="assignee-meta-tile">
                    <span className="assignee-meta-label">Created On</span>
                    <strong className="assignee-meta-value">{toDisplayDate(issue.createdOn)}</strong>
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <div className="assignee-meta-tile">
                    <span className="assignee-meta-label">Last Updated</span>
                    <strong className="assignee-meta-value">{toDisplayDate(issue.lastUpdated)}</strong>
                  </div>
                </div>
              </div>

              <div className="assignee-status-editor">
                <label className="form-label mb-0 fw-semibold">Update Status</label>
                <select
                  className="form-select"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  {ISSUE_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
                <button
                  className="btn btn-success"
                  type="button"
                  onClick={handleSave}
                  disabled={status === issue.status}
                >
                  Save Status
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AssigneeViewIssue;
