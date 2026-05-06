import { useState, useEffect } from "react";
import API from "./api";
import "./tasks.css";

export default function Tasks({ user }) {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    project_id: "",
    user_id: "",
    deadline: "",
  });

  useEffect(() => {
    fetchTasks();
    fetchProjects();
  }, [user.id]);

  const fetchTasks = async () => {
    try {
      if (user.role === "Admin") {
        const res = await API.get("/tasks");
        setTasks(res.data);
      } else {
        const res = await API.get(`/tasks/user/${user.id}`);
        setTasks(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await API.get("/projects");
      setProjects(res.data);
    } catch (err) {
      console.error("Failed to fetch projects:", err);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (
      !newTask.title ||
      !newTask.project_id ||
      !newTask.user_id
    ) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      const taskData = {
        title: newTask.title,
        description: newTask.description,
        user_id: parseInt(newTask.user_id),
        project_id: parseInt(newTask.project_id),
        deadline: newTask.deadline ? new Date(newTask.deadline) : null,
      };

      await API.post("/tasks", taskData, {
        params: { user_id: user.id },
      });
      setNewTask({
        title: "",
        description: "",
        project_id: "",
        user_id: "",
        deadline: "",
      });
      setShowForm(false);
      fetchTasks();
      alert("Task created successfully!");
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to create task");
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await API.put(
        `/tasks/${taskId}`,
        { status: newStatus },
        {
          params: { user_id: user.id },
        }
      );
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to update task");
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      await API.delete(`/tasks/${taskId}`, {
        params: { user_id: user.id },
      });
      fetchTasks();
      alert("Task deleted successfully!");
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to delete task");
    }
  };

  const getFilteredTasks = () => {
    if (filter === "all") return tasks;
    return tasks.filter((task) => task.status === filter);
  };

  const getTaskStatusColor = (status) => {
    const colors = {
      "To Do": "#e74c3c",
      "In Progress": "#f39c12",
      Done: "#2ecc71",
    };
    return colors[status] || "#95a5a6";
  };

  const filteredTasks = getFilteredTasks();

  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }

  return (
    <div className="tasks-container">
      <div className="tasks-header">
        <h1>✓ Tasks</h1>
        {user.role === "Admin" && (
          <button
            className="btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "+ New Task"}
          </button>
        )}
      </div>

      {user.role !== "Admin" && (
        <div className="member-info">
          <p>📌 You can update the status of your assigned tasks below.</p>
        </div>
      )}

      {showForm && user.role === "Admin" && (
        <div className="form-card">
          <h3>Create New Task</h3>
          <form onSubmit={handleCreateTask}>
            <div className="form-row">
              <div className="form-group">
                <label>Task Title *</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                  placeholder="e.g., Design homepage"
                />
              </div>
              <div className="form-group">
                <label>Project *</label>
                <select
                  value={newTask.project_id}
                  onChange={(e) =>
                    setNewTask({ ...newTask, project_id: e.target.value })
                  }
                >
                  <option value="">Select a project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Assign To (User ID) *</label>
                <input
                  type="number"
                  value={newTask.user_id}
                  onChange={(e) =>
                    setNewTask({ ...newTask, user_id: e.target.value })
                  }
                  placeholder="Enter user ID"
                />
              </div>
              <div className="form-group">
                <label>Deadline</label>
                <input
                  type="datetime-local"
                  value={newTask.deadline}
                  onChange={(e) =>
                    setNewTask({ ...newTask, deadline: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={newTask.description}
                onChange={(e) =>
                  setNewTask({ ...newTask, description: e.target.value })
                }
                placeholder="Add task details..."
                rows="3"
              ></textarea>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary">
                Create Task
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

      <div className="tasks-filter">
        <button
          className={`filter-btn ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All ({tasks.length})
        </button>
        <button
          className={`filter-btn ${filter === "To Do" ? "active" : ""}`}
          onClick={() => setFilter("To Do")}
        >
          To Do
        </button>
        <button
          className={`filter-btn ${filter === "In Progress" ? "active" : ""}`}
          onClick={() => setFilter("In Progress")}
        >
          In Progress
        </button>
        <button
          className={`filter-btn ${filter === "Done" ? "active" : ""}`}
          onClick={() => setFilter("Done")}
        >
          Completed
        </button>
      </div>

      <div className="tasks-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <p>
              {filter === "all"
                ? "No tasks yet"
                : `No ${filter.toLowerCase()} tasks`}
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div key={task.id} className="task-card">
              <div className="task-header">
                <h3>{task.title}</h3>
                <span
                  className="task-status"
                  style={{ backgroundColor: getTaskStatusColor(task.status) }}
                >
                  {task.status}
                </span>
              </div>

              {task.description && (
                <p className="task-description">{task.description}</p>
              )}

              <div className="task-meta">
                <span className="meta-item">
                  👤 User ID: {task.user_id}
                </span>
                {task.deadline && (
                  <span className="meta-item">
                    📅{" "}
                    {new Date(task.deadline).toLocaleDateString()}{" "}
                    {new Date(task.deadline).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                )}
                <span className="meta-item">
                  📁 Project ID: {task.project_id}
                </span>
              </div>

              <div className="task-actions">
                {user.role === "Admin" || task.user_id === user.id ? (
                  <>
                    <select
                      value={task.status}
                      onChange={(e) =>
                        handleStatusChange(task.id, e.target.value)
                      }
                      className="status-select"
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                    </select>
                  </>
                ) : null}

                {user.role === "Admin" && (
                  <button
                    className="btn-delete"
                    onClick={() => handleDeleteTask(task.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
