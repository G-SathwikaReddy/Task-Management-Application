import { useState, useEffect } from "react";
import API from "./api";
import "./projects.css";

export default function Projects({ user }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    description: "",
  });
  const [newMember, setNewMember] = useState("");
  const [allUsers, setAllUsers] = useState([]);

  useEffect(() => {
    fetchProjects();
    if (user.role === "Admin") {
      fetchAllUsers();
    }
  }, [user.role]);

  const fetchProjects = async () => {
    try {
      const res = await API.get("/projects");
      setProjects(res.data);
    } catch (err) {
      console.error("Failed to fetch projects:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      // This would need a /users endpoint
      // For now, we'll skip this
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.name || !newProject.description) {
      alert("Please fill in all fields");
      return;
    }

    try {
      const res = await API.post("/projects", newProject, {
        params: { user_id: user.id },
      });
      setProjects([...projects, res.data]);
      setNewProject({ name: "", description: "" });
      setShowForm(false);
      alert("Project created successfully!");
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to create project");
    }
  };

  const handleAddMember = async (projectId) => {
    if (!newMember) {
      alert("Please enter a user ID");
      return;
    }

    try {
      await API.post(`/projects/${projectId}/members`, {
        user_id: user.id,
        new_member_id: parseInt(newMember),
      });
      setNewMember("");
      setShowMemberForm(false);
      fetchProjects();
      alert("Member added successfully!");
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to add member");
    }
  };

  if (loading) {
    return <div className="loading">Loading projects...</div>;
  }

  return (
    <div className="projects-container">
      <div className="projects-header">
        <h1>📁 Projects</h1>
        {user.role === "Admin" && (
          <button
            className="btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "+ New Project"}
          </button>
        )}
      </div>

      {user.role !== "Admin" && (
        <div className="access-denied">
          <p>Only admins can create projects. View projects you're added to below.</p>
        </div>
      )}

      {showForm && user.role === "Admin" && (
        <div className="form-card">
          <h3>Create New Project</h3>
          <form onSubmit={handleCreateProject}>
            <div className="form-group">
              <label>Project Name</label>
              <input
                type="text"
                value={newProject.name}
                onChange={(e) =>
                  setNewProject({ ...newProject, name: e.target.value })
                }
                placeholder="e.g., Website Development"
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={newProject.description}
                onChange={(e) =>
                  setNewProject({ ...newProject, description: e.target.value })
                }
                placeholder="Describe your project goals..."
                rows="4"
              ></textarea>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">
                Create Project
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="projects-grid">
        {projects.length === 0 ? (
          <div className="empty-state">
            <p>No projects yet. {user.role === "Admin" && "Create one to get started!"}</p>
          </div>
        ) : (
          projects.map((project) => (
            <div key={project.id} className="project-card">
              <div className="project-header">
                <h3>{project.name}</h3>
                {project.created_by === user.id && (
                  <span className="badge-admin">Admin</span>
                )}
              </div>
              <p className="project-description">{project.description}</p>
              <div className="project-meta">
                <span className="created-date">
                  Created: {new Date(project.created_at).toLocaleDateString()}
                </span>
              </div>

              {user.role === "Admin" && project.created_by === user.id && (
                <div className="project-actions">
                  <button
                    className="btn-small"
                    onClick={() => {
                      setSelectedProject(project.id);
                      setShowMemberForm(selectedProject === project.id ? false : true);
                    }}
                  >
                    {selectedProject === project.id ? "Hide" : "Add Members"}
                  </button>
                </div>
              )}

              {selectedProject === project.id && showMemberForm && (
                <div className="member-form">
                  <h4>Add Team Member</h4>
                  <div className="form-group">
                    <label>User ID</label>
                    <div className="input-with-button">
                      <input
                        type="number"
                        value={newMember}
                        onChange={(e) => setNewMember(e.target.value)}
                        placeholder="Enter user ID"
                      />
                      <button
                        className="btn-small"
                        onClick={() => handleAddMember(project.id)}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
