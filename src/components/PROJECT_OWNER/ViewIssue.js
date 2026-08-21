import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getIssueById } from "../../services/issue-service/IssueService";
import { getProjectById } from "../../services/projectOwnerService";
import { getAllUsers } from "../../services/user-service/UserService";
import "../../styles/PROJECT_OWNER/ProjectDashboard.css";
import "../../styles/PROJECT_OWNER/ViewIssue.css";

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

function ViewIssue() {
  const { issueId } = useParams();
  const [issue, setIssue] = useState(null);
  const [projectName, setProjectName] = useState("");
  const [createdByName, setCreatedByName] = useState("");
  const [assigneeName, setAssigneeName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadIssue = async () => {
      try {
        const response = await getIssueById(issueId);

        if (isMounted) {
          setIssue(response);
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

          const assignee = userList?.find(
            (candidate) => String(candidate.userId) === String(issue.assignee)
          );
          setAssigneeName(assignee?.name ?? "");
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

  return (
    <div className="issue-detail-page">
      <div className="issue-detail-shell">
        <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2">
          <Link className="btn btn-outline-success issue-detail-back" to="/">
            &larr; Back to Dashboard
          </Link>

          {issue && (
            <Link className="btn btn-success issue-detail-back" to={`/issues/${issue.issueId}/edit`}>
              Edit Issue
            </Link>
          )}
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {!error && !issue && (
          <div className="issue-detail-loading">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-secondary mt-3 mb-0">Fetching issue details...</p>
          </div>
        )}

        {issue && (
          <div className="issue-detail-card card">
            <div className="issue-detail-hero">
              <span className="issue-detail-eyebrow">Issue #{issue.issueId}</span>

              <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap">
                <h1 className="issue-detail-title">{issue.summary}</h1>
                <span
                  className={`badge rounded-pill text-bg-${priorityTone(issue.priority)} issue-detail-priority`}
                >
                  {issue.priority} priority
                </span>
              </div>

              <div className="d-flex flex-wrap gap-2 mt-3">
                <span className="badge rounded-pill text-bg-light issue-detail-chip">
                  {issue.status}
                </span>
                <span className="badge rounded-pill text-bg-light issue-detail-chip">
                  {issue.type}
                </span>
                {issue.tags && (
                  <span className="badge rounded-pill text-bg-light issue-detail-chip">
                    #{issue.tags}
                  </span>
                )}
              </div>
            </div>

            <div className="card-body p-4 p-md-5">
              <p className="issue-detail-description">
                {issue.description || "No description provided."}
              </p>

              <div className="row g-3">
                <div className="col-6 col-lg-3">
                  <div className="issue-meta-tile">
                    <span className="issue-meta-label">Story Points</span>
                    <strong className="issue-meta-value">{issue.storyPoint ?? "--"}</strong>
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <div className="issue-meta-tile">
                    <span className="issue-meta-label">Sprint</span>
                    <strong className="issue-meta-value">{issue.sprint || "--"}</strong>
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <div className="issue-meta-tile">
                    <span className="issue-meta-label">Assignee</span>
                    <strong className="issue-meta-value">{assigneeName || "Unassigned"}</strong>
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <div className="issue-meta-tile">
                    <span className="issue-meta-label">Created By</span>
                    <strong className="issue-meta-value">{createdByName || issue.createdBy || "--"}</strong>
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <div className="issue-meta-tile">
                    <span className="issue-meta-label">Project</span>
                    <strong className="issue-meta-value">{projectName || issue.project || "--"}</strong>
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <div className="issue-meta-tile">
                    <span className="issue-meta-label">Created On</span>
                    <strong className="issue-meta-value">{toDisplayDate(issue.createdOn)}</strong>
                  </div>
                </div>

                <div className="col-6 col-lg-3">
                  <div className="issue-meta-tile">
                    <span className="issue-meta-label">Last Updated</span>
                    <strong className="issue-meta-value">{toDisplayDate(issue.lastUpdated)}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ViewIssue;
