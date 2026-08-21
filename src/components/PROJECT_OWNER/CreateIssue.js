import React, { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { createIssue } from "../../services/issue-service/IssueService";
import "../../styles/PROJECT_OWNER/ProjectDashboard.css";
import "../../styles/PROJECT_OWNER/CreateIssue.css";

const ISSUE_STATUSES = ["To_Do", "Development", "Testing", "Completed"];

function CreateIssue() {
  const navigate = useNavigate();
  const {
    projects,
    selectedProjectId,
    assigneeOptions,
    user,
    onIssueCreated,
  } = useOutletContext();

  const [formData, setFormData] = useState({
    projectId: selectedProjectId || projects[0]?.projectId || "",
    summary: "",
    description: "",
    assignee: "",
    priority: "MEDIUM",
    status: "To_Do",
    type: "TASK",
    tags: "",
    sprint: "",
    storyPoint: "",
  });
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const summary = formData.summary.trim();

    if (!formData.projectId) {
      setError("Create a project before adding an issue.");
      return;
    }

    if (!summary) {
      setError("Issue title is required.");
      return;
    }

    if (!formData.assignee) {
      setError("Assignee is required.");
      return;
    }

    try {
      const newIssue = await createIssue({
        summary,
        description: formData.description.trim(),
        project: formData.projectId,
        assignee: formData.assignee,
        createdBy: user.userId,
        priority: formData.priority,
        status: formData.status,
        type: formData.type,
        tags: formData.tags.trim(),
        sprint: formData.sprint.trim(),
        storyPoint: formData.storyPoint || 0,
        createdOn: new Date().toISOString().slice(0, 10),
        lastUpdated: new Date().toISOString().slice(0, 10),
      });

      onIssueCreated(newIssue);
    } catch {
      setError("Unable to create issue. Please try again.");
    }
  };

  if (projects.length === 0) {
    return (
      <div className="create-issue-page">
        <div className="create-issue-shell">
          <h1 className="page-title display-6 fw-semibold">Create Issue</h1>
          <p className="page-subtitle text-secondary mb-4">
            Add an issue to one of your projects.
          </p>
          <div className="empty-state card card-body">
            <h2>No projects available</h2>
            <p>Create a project before adding an issue.</p>
            <button className="btn btn-success" onClick={() => navigate("/create-project")}>
              Create Project
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="create-issue-page">
      <div className="create-issue-shell">
        <div className="create-issue-card card">
          <div className="create-issue-hero">
            <span className="create-issue-eyebrow">New Issue</span>
            <h1 className="create-issue-title">Create Issue</h1>
            <p className="create-issue-subtitle">
              Add an issue to one of your projects and assign it to a teammate.
            </p>
          </div>

          <form className="create-issue-form d-flex flex-column gap-3" onSubmit={handleSubmit}>
            <label className="form-label">
              Project
              <select
                name="projectId"
                className="form-select"
                value={formData.projectId}
                onChange={handleChange}
              >
                {projects.map((project) => (
                  <option key={project.projectId} value={project.projectId}>
                    {project.projectName}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-label">
              Issue title
              <input
                name="summary"
                value={formData.summary}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter issue title"
              />
            </label>

            <label className="form-label">
              Description
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-control"
                placeholder="Describe the issue"
              />
            </label>

            <span className="create-issue-section-label">Assignment &amp; Priority</span>

            <div className="row g-3 create-issue-grid-row">
              <div className="col-md-6">
                <label className="form-label">
                  <span className="create-issue-field-label">Assignee</span>
                  <select
                    name="assignee"
                    className="form-select"
                    value={formData.assignee}
                    onChange={handleChange}
                  >
                    <option value="">Select an assignee</option>
                    {assigneeOptions.map((assignee) => (
                      <option key={assignee.userId} value={assignee.userId}>
                        {assignee.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="col-md-3">
                <label className="form-label">
                  <span className="create-issue-field-label">Priority</span>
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

              <div className="col-md-3">
                <label className="form-label">
                  <span className="create-issue-field-label">Status</span>
                  <select
                    name="status"
                    className="form-select"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    {ISSUE_STATUSES.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <span className="create-issue-section-label">Planning Details</span>

            <div className="row g-3 create-issue-grid-row">
              <div className="col-md-3">
                <label className="form-label">
                  <span className="create-issue-field-label">Type</span>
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

              <div className="col-md-3">
                <label className="form-label">
                  <span className="create-issue-field-label">Story Points</span>
                  <input
                    type="number"
                    name="storyPoint"
                    value={formData.storyPoint}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="e.g. 3"
                  />
                </label>
              </div>

              <div className="col-md-3">
                <label className="form-label">
                  <span className="create-issue-field-label">Sprint</span>
                  <input
                    name="sprint"
                    value={formData.sprint}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="e.g. Sprint 4"
                  />
                </label>
              </div>

              <div className="col-md-3">
                <label className="form-label">
                  <span className="create-issue-field-label">Tags</span>
                  <input
                    name="tags"
                    value={formData.tags}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="e.g. backend, urgent"
                  />
                </label>
              </div>
            </div>

            {error && (
              <p className="form-error alert alert-danger mb-0">{error}</p>
            )}

            <button className="btn btn-success create-issue-submit align-self-start" type="submit">
              Create Issue
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateIssue;
