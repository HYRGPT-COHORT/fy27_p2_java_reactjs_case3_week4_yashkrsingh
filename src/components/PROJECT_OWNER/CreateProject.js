import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { createProject } from "../../services/projectOwnerService";

function CreateProject() {
  const { user, onProjectCreated } = useOutletContext();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
  });
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const name = formData.name.trim();

    if (!name) {
      setError("Project name is required.");
      return;
    }

    if (!formData.startDate || !formData.endDate) {
      setError("Start Date and End Date are required.");
      return;
    }

    if (formData.endDate < formData.startDate) {
      setError("End Date should not be less than Start Date.");
      return;
    }

    try {
      // <input type="date"> already yields "yyyy-MM-dd", matching the LocalDate columns as-is.
      const newProject = await createProject({
        projectName: name,
        projectOwner: user.userId,
        startDate: formData.startDate,
        endDate: formData.endDate,
      });

      onProjectCreated(newProject);
    } catch {
      setError("Unable to create project. Please try again.");
    }
  };

  return (
    <>
      <h1 className="page-title display-6 fw-semibold">Create Project</h1>
      <p className="page-subtitle text-secondary mb-4">
        Add a project to your dashboard.
      </p>

      <form className="form-card card card-body gap-3" onSubmit={handleSubmit}>
        <label className="form-label">
          Project name
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="form-control"
            placeholder="Enter project name"
          />
        </label>

        <label className="form-label">
          Description
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="form-control"
            placeholder="Describe the project"
          />
        </label>

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">
              Start Date
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="form-control"
              />
            </label>
          </div>

          <div className="col-md-6">
            <label className="form-label">
              End Date
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className="form-control"
              />
            </label>
          </div>
        </div>

        {error && (
          <p className="form-error alert alert-danger mb-0">{error}</p>
        )}

        <button className="btn btn-success" type="submit">
          Create Project
        </button>
      </form>
    </>
  );
}

export default CreateProject;
