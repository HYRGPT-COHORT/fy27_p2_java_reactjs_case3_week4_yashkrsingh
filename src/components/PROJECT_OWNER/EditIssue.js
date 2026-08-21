import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getIssueById, updateIssue } from "../../services/issue-service/IssueService";
import { getAllUsers } from "../../services/user-service/UserService";
import { getProjectById } from "../../services/projectOwnerService";
import "../../styles/PROJECT_OWNER/ProjectDashboard.css";
import "../../styles/PROJECT_OWNER/EditIssue.css";

function EditIssue() {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [assigneeUsers, setAssigneeUsers] = useState([]);
  const [projectName, setProjectName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadIssue = async () => {
      try {
        const issue = await getIssueById(issueId);

        if (isMounted) {
          setFormData(issue);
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
    let isMounted = true;

    const loadAssignees = async () => {
      try {
        const users = await getAllUsers();
        const userList = Array.isArray(users) ? users : users?.users;

        if (isMounted && Array.isArray(userList)) {
          setAssigneeUsers(userList.filter((candidate) => candidate.role === "ASSIGNEE"));
        }
      } catch {
        // Non-critical: the assignee dropdown will just be empty.
      }
    };

    loadAssignees();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!formData?.project) return;

    let isMounted = true;

    const loadProjectName = async () => {
      try {
        const project = await getProjectById(formData.project);

        if (isMounted) {
          setProjectName(project?.projectName ?? "");
        }
      } catch {
        // Non-critical: falls back to showing the raw project id.
      }
    };

    loadProjectName();

    return () => {
      isMounted = false;
    };
  }, [formData?.project]);

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await updateIssue(issueId, {
        ...formData,
        lastUpdated: new Date().toISOString().slice(0, 10),
      });
      navigate(`/issues/${issueId}`);
    } catch {
      setError("Unable to update this issue. Please try again.");
    }
  };

  return (
    <div className="edit-issue-page">
      <div className="edit-issue-shell">
        <Link className="btn btn-outline-success edit-issue-back mb-4" to={`/issues/${issueId}`}>
          &larr; Back to Issue
        </Link>

        {error && <div className="alert alert-danger">{error}</div>}

        {!error && !formData && (
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )}

        {formData && (
          <div className="edit-issue-card card">
            <div className="edit-issue-hero">
              <span className="edit-issue-eyebrow">Issue #{formData.issueId}</span>
              <h1 className="edit-issue-title">Edit Issue</h1>
            </div>

            <form className="edit-issue-form d-flex flex-column gap-3" onSubmit={handleSubmit}>
              <label className="form-label">
                Summary
                <input
                  name="summary"
                  className="form-control"
                  value={formData.summary}
                  onChange={handleChange}
                  placeholder="Enter issue summary"
                />
              </label>

              <label className="form-label">
                Description
                <textarea
                  name="description"
                  className="form-control"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the issue"
                  rows={4}
                />
              </label>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">
                    Priority
                    <select
                      name="priority"
                      className="form-select"
                      value={formData.priority}
                      onChange={handleChange}
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </label>
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Status
                    <select
                      name="status"
                      className="form-select"
                      value={formData.status}
                      onChange={handleChange}
                    >
                      <option value="To_Do">To Do</option>
                      <option value="Development">Development</option>
                      <option value="Testing">Testing</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </label>
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Type
                    <select
                      name="type"
                      className="form-select"
                      value={formData.type}
                      onChange={handleChange}
                    >
                      <option value="BUG">Bug</option>
                      <option value="TASK">Task</option>
                      <option value="STORY">Story</option>
                    </select>
                  </label>
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Story Points
                    <input
                      type="number"
                      name="storyPoint"
                      className="form-control"
                      value={formData.storyPoint ?? ""}
                      onChange={handleChange}
                    />
                  </label>
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Sprint
                    <input
                      name="sprint"
                      className="form-control"
                      value={formData.sprint ?? ""}
                      onChange={handleChange}
                      placeholder="e.g. Sprint 4"
                    />
                  </label>
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Tags
                    <input
                      name="tags"
                      className="form-control"
                      value={formData.tags ?? ""}
                      onChange={handleChange}
                      placeholder="e.g. backend, urgent"
                    />
                  </label>
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    Assignee
                    <select
                      name="assignee"
                      className="form-select"
                      value={formData.assignee ?? ""}
                      onChange={handleChange}
                    >
                      <option value="">Unassigned</option>
                      {assigneeUsers.map((assignee) => (
                        <option key={assignee.userId} value={assignee.userId}>
                          {assignee.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="col-md-6">
                  <label className="form-label d-block">Project</label>
                  <div className="edit-issue-readonly">{projectName || formData.project}</div>
                </div>
              </div>

              <button className="btn btn-success" type="submit">
                Save Changes
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default EditIssue;
