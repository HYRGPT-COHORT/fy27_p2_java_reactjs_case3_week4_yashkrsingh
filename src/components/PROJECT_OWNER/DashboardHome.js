import React from "react";
import { Link, useOutletContext } from "react-router-dom";

const STATUS_MODIFIERS = {
  To_Do: "dashboard-status-column--todo",
  Development: "dashboard-status-column--development",
  Testing: "dashboard-status-column--testing",
  Completed: "dashboard-status-column--completed",
};

const toDisplayDate = (isoDate) => {
  if (!isoDate) return "--";

  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return "--";

  return `${day}-${month}-${year}`;
};

function DashboardHome() {
  const {
    projects,
    totalIssues,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    user,
    assigneeOptions,
    assigneeFilter,
    setAssigneeFilter,
    priorityFilter,
    setPriorityFilter,
    groupedIssues,
    issueStatuses,
  } = useOutletContext();

  if (projects.length === 0) {
    return (
      <>
        <h1 className="page-title display-6 fw-semibold">Project Dashboard</h1>
        <p className="page-subtitle text-secondary mb-4">
          View your projects and track the issues assigned to each one.
        </p>

        <div className="empty-state card card-body">
          <h2>No projects available</h2>
          <p>Create your first project to start tracking issues.</p>
          <Link className="btn btn-success" to="/create-project">
            Create Project
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className="page-title display-6 fw-semibold">Project Dashboard</h1>
      <p className="page-subtitle text-secondary mb-4">
        Track issues by status and filter by assignee and priority.
      </p>

      <div className="summary-grid row g-3 mb-4">
        <div className="summary-card card col-md-4">
          Projects
          <strong>{projects.length}</strong>
        </div>
        <div className="summary-card card col-md-4">
          Issues
          <strong>{totalIssues}</strong>
        </div>
        <div className="summary-card card col-md-4">
          Selected project
          <strong>{selectedProject ? 1 : 0}</strong>
        </div>
      </div>

      <section className="dashboard-details card card-body mb-4">
        <div className="row g-3">
          <div className="col-lg-4 col-md-6">
            <label className="form-label">Project Name</label>
            <select
              className="form-select"
              value={selectedProjectId || ""}
              onChange={(event) => setSelectedProjectId(event.target.value)}
            >
              {projects.map((project) => (
                <option key={project.projectId} value={project.projectId}>
                  {project.projectName}
                </option>
              ))}
            </select>
          </div>

          <div className="col-lg-4 col-md-6">
            <label className="form-label">Project Owner Name</label>
            <div className="dashboard-label">{user.name.toUpperCase()}</div>
          </div>

          <div className="col-lg-4 col-md-12">
            <label className="form-label">Start Date / End Date</label>
            <div className="dashboard-label">
              {toDisplayDate(selectedProject?.startDate)} / {toDisplayDate(selectedProject?.endDate)}
            </div>
          </div>

          <div className="col-lg-4 col-md-6">
            <label className="form-label">Filter by Assignee</label>
            <select
              className="form-select"
              value={assigneeFilter}
              onChange={(event) => setAssigneeFilter(event.target.value)}
            >
              <option value="All">All</option>
              {assigneeOptions.map((assignee) => (
                <option key={assignee.userId} value={assignee.userId}>
                  {assignee.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-lg-4 col-md-6">
            <label className="form-label">Filter by Priority</label>
            <select
              className="form-select"
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
            >
              <option value="All">All</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
        </div>
      </section>

      <section className="status-board row g-3">
        {issueStatuses.map((status) => (
          <div className="col-xl-3 col-lg-6" key={status}>
            <div className={`status-column card h-100 dashboard-status-column ${STATUS_MODIFIERS[status]}`}>
              <header className="status-column-header">
                <h2>{status}</h2>
                <span>{groupedIssues[status].length}</span>
              </header>

              <div className="status-column-body">
                {groupedIssues[status].length === 0 ? (
                  <p className="status-empty">No issues</p>
                ) : (
                  groupedIssues[status].map((issue) => (
                    <Link
                      className="issue-card dashboard-issue-card"
                      key={issue.issueId}
                      to={`/issues/${issue.issueId}`}
                    >
                      <p className="issue-id">Id: {issue.issueId}</p>
                      <h3>{issue.summary}</h3>
                      <p>{issue.description || "No description provided."}</p>

                      <div className="issue-card-meta">
                        <span>
                          {assigneeOptions.find(
                            (assignee) => String(assignee.userId) === String(issue.assignee)
                          )?.name ?? "Unassigned"}
                        </span>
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
    </>
  );
}

export default DashboardHome;
