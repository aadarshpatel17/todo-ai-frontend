import React, { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";

const HomePage = () => {
  const [tasks, setTasks] = useState([]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [taskToUpdate, setTaskToUpdate] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestionsModal, setShowSuggestionsModal] = useState(false);

  const apiUrl = import.meta.env.VITE_API_URL;

  const [newTask, setNewTask] = useState({
    id: "",
    title: "",
    description: "",
    status: "Pending",
    priority: "Low",
  });

  // Fetch tasks from backend when page loads
  useEffect(() => {
    getAllTasks();
  }, []);

  const getAllTasks = async () => {
    try {
      const response = await fetch(`${apiUrl}`);
      if (!response.ok) {
        throw new Error("Failed to fetch tasks");
      }
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const handleAddTask = async () => {
    try {
      const taskPayload = {
        title: newTask.title,
        description: newTask.description,
        priority: newTask.priority.toUpperCase(),
        status: newTask.status.toUpperCase(),
      };

      const response = await fetch(`${apiUrl}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(taskPayload),
      });

      if (!response.ok) {
        throw new Error("Failed to add task");
      }

      const savedTask = await response.json();

      // Update local state with the task returned from backend
      getAllTasks();

      // Close modal & reset form
      setShowAddModal(false);
      setNewTask({
        id: "",
        title: "",
        description: "",
        status: "Pending",
        priority: "Low",
      });
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

  const handleUpdateTask = async (id, taskToUpdate) => {
    try {
      const taskPayload = {
        title: taskToUpdate.title,
        description: taskToUpdate.description,
        priority: taskToUpdate.priority.toUpperCase(),
        status: taskToUpdate.status.toUpperCase(),
      };
      const response = await fetch(`${apiUrl}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(taskPayload),
      });

      if (!response.ok) {
        throw new Error("Failed to update task");
      }
      setShowUpdateModal(false);
      getAllTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      const response = await fetch(`${apiUrl}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }
      setShowDeleteConfirm(false);
      setTaskToDelete(null);
      getAllTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleAISuggestion = async () => {
    try {
      const response = await fetch(`${apiUrl}/suggest`);
      if (!response.ok) throw new Error("Failed to fetch AI suggestions");

      const data = await response.json();
      // Assign unique IDs to each suggested task
      setSuggestions(
        (data || []).map((task) => ({
          ...task,
          id: uuidv4(),
        }))
      );

      setShowSuggestionsModal(true); // Show modal
    } catch (error) {
      console.error("Error fetching AI suggestions:", error);
    }
  };

  const handleAddSuggestion = async (suggestion) => {
    try {
      const res = await fetch(`${apiUrl}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(suggestion),
      });
      if (!res.ok) throw new Error("Failed to add task");

      // Update frontend immediately
      setTasks((prev) => [...prev, suggestion]);
      // Remove from suggestions modal
      setSuggestions((prev) => prev.filter((t) => t.id !== suggestion.id));
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

  const handleDeleteSuggestion = (id) => {
    setSuggestions((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-indigo-700">Task List</h2>
        <div className="space-x-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
          >
            Add Task
          </button>
          <button
            onClick={() => {
              setShowSuggestionsModal(true);
              handleAISuggestion();
            }}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
          >
            Get AI Suggestion
          </button>
        </div>
      </div>

      {/* Task Table */}
      <div className="overflow-x-auto shadow-lg rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-indigo-600 text-white">
              <th className="p-3">ID</th>
              <th className="p-3">Title</th>
              <th className="p-3">Description</th>
              <th className="p-3">Status</th>
              <th className="p-3">Priority</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id} className="border-b hover:bg-gray-100">
                <td className="p-3">{task.id}</td>
                <td className="p-3">{task.title}</td>
                <td className="p-3">{task.description}</td>
                <td className="p-3">{task.status}</td>
                <td className="p-3">{task.priority}</td>
                <td className="p-3 space-x-2">
                  <button
                    onClick={() => {
                      setTaskToUpdate(task);
                      setShowUpdateModal(true);
                    }}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg"
                  >
                    Update
                  </button>
                  <button
                    onClick={() => {
                      setTaskToDelete(task);
                      setShowDeleteConfirm(true);
                    }}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {tasks.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center p-4 text-gray-500">
                  No tasks available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
            <h3 className="text-xl font-bold mb-4">Add New Task</h3>
            <input
              type="text"
              placeholder="Title"
              value={newTask.title}
              onChange={(e) =>
                setNewTask({ ...newTask, title: e.target.value })
              }
              className="w-full border p-2 rounded mb-2"
            />
            <textarea
              placeholder="Description"
              value={newTask.description}
              onChange={(e) =>
                setNewTask({ ...newTask, description: e.target.value })
              }
              className="w-full border p-2 rounded mb-2"
            />
            <select
              value={newTask.status}
              onChange={(e) =>
                setNewTask({ ...newTask, status: e.target.value })
              }
              className="w-full border p-2 rounded mb-2"
            >
              <option>Pending</option>
              <option>In_Progress</option>
              <option>Completed</option>
            </select>
            <select
              value={newTask.priority}
              onChange={(e) =>
                setNewTask({ ...newTask, priority: e.target.value })
              }
              className="w-full border p-2 rounded mb-2"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleAddTask}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
              >
                Add Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Task Modal */}
      {showUpdateModal && taskToUpdate && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
            <h3 className="text-xl font-bold mb-4">Update Task</h3>
            <input
              type="text"
              value={taskToUpdate.title}
              onChange={(e) =>
                setTaskToUpdate({ ...taskToUpdate, title: e.target.value })
              }
              className="w-full border p-2 rounded mb-2"
            />
            <textarea
              value={taskToUpdate.description}
              onChange={(e) =>
                setTaskToUpdate({
                  ...taskToUpdate,
                  description: e.target.value,
                })
              }
              className="w-full border p-2 rounded mb-2"
            />
            <select
              value={taskToUpdate.status}
              onChange={(e) =>
                setTaskToUpdate({ ...taskToUpdate, status: e.target.value })
              }
              className="w-full border p-2 rounded mb-2"
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
            <select
              value={taskToUpdate.priority}
              onChange={(e) =>
                setTaskToUpdate({ ...taskToUpdate, priority: e.target.value })
              }
              className="w-full border p-2 rounded mb-2"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowUpdateModal(false)}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => handleUpdateTask(taskToUpdate.id, taskToUpdate)}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && taskToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg w-80 shadow-lg text-center">
            <p className="text-lg mb-4">
              Are you sure you want to delete{" "}
              <span className="font-bold">{taskToDelete.title}</span>?
            </p>
            <div className="flex justify-center space-x-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleDeleteTask(taskToDelete.id);
                  setShowDeleteConfirm(true);
                }}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suggestion Modal UI */}
      {showSuggestionsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-96">
            <h2 className="text-lg font-bold mb-4">AI Task Suggestions</h2>
            {suggestions.length === 0 ? (
              <p>No suggestions available</p>
            ) : (
              suggestions.map((task) => (
                <div
                  key={task.id}
                  className="flex flex-col gap-2 mb-3 border p-2 rounded"
                >
                  <div>
                    <h3 className="font-semibold">{task.title}</h3>
                    <p className="text-sm text-gray-700">{task.description}</p>
                    <p className="text-xs text-gray-500">
                      Status: {task.status} | Priority: {task.priority}
                    </p>
                  </div>
                  <div className="flex gap-2 self-end">
                    <button
                      onClick={() => handleAddSuggestion(task)}
                      className="bg-green-600 text-white px-2 py-1 rounded"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => handleDeleteSuggestion(task.id)}
                      className="bg-red-600 text-white px-2 py-1 rounded"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
            <button
              onClick={() => setShowSuggestionsModal(false)}
              className="mt-4 bg-gray-500 text-white px-4 py-2 rounded w-full"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
