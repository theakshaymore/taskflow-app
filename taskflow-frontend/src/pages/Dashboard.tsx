import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBoardStore } from "../store/boardStore";
import { useAuthStore } from "../store/authStore";
import api from "../services/api";
import type { Board } from "../types";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { boards, setBoards } = useBoardStore();
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchBoards();
  }, []);

  const fetchBoards = async () => {
    try {
      const response = await api.get("/boards");
      setBoards(response.data);
    } catch (error) {
      console.error("Failed to fetch boards:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const response = await api.post("/boards", {
        title,
        background: "#0079bf",
      });
      setBoards([...boards, response.data]);
      setTitle("");
      setShowModal(false);
    } catch (error) {
      console.error("Failed to create board:", error);
    } finally {
      setCreating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Navbar */}
      <div className="navbar bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 sticky top-0 z-50 h-[64px]">
        <div className="flex-1">
          <a className="flex items-center gap-2 text-xl font-bold text-gray-800 hover:opacity-80 transition-opacity cursor-pointer">
            <span className="bg-gradient-to-tr from-blue-600 to-indigo-600 text-white p-1.5 rounded-lg text-sm">
              TF
            </span>
            <span className="tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              TaskFlow
            </span>
          </a>
        </div>
        <div className="flex-none gap-4">
          <div className="dropdown dropdown-end">
            <label
              tabIndex={0}
              className="btn btn-ghost btn-circle avatar ring-2 ring-gray-100 hover:ring-blue-100 transition-all"
            >
              {user?.avatar ? (
                <div className="w-10 rounded-full">
                  <img src={user.avatar} alt={user.name} />
                </div>
              ) : (
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-sm shadow-md">
                  <span>{user?.name?.charAt(0).toUpperCase()}</span>
                </div>
              )}
            </label>
            <ul
              tabIndex={0}
              className="mt-3 p-2 shadow-2xl menu menu-compact dropdown-content bg-white rounded-xl w-60 border border-gray-100"
            >
              <div className="px-4 py-3 border-b border-gray-50 mb-2">
                <p className="font-bold text-gray-800">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
              <li>
                <a className="py-2.5 px-4 text-gray-600 hover:bg-gray-50 hover:text-blue-600 rounded-lg font-medium">
                  👤 Profile
                </a>
              </li>
              <li>
                <a className="py-2.5 px-4 text-gray-600 hover:bg-gray-50 hover:text-blue-600 rounded-lg font-medium">
                  ⚙️ Settings
                </a>
              </li>
              <div className="divider my-1"></div>
              <li>
                <a
                  onClick={handleLogout}
                  className="text-red-600 hover:bg-red-50 py-2.5 px-4 rounded-lg font-medium"
                >
                  🚪 Logout
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Boards</h1>
            {/* <p className="text-gray-500">
              Select a board to verify activity or create a new one.
            </p> */}
          </div>
          <button
            className="btn btn-primary btn-lg shadow-lg shadow-blue-500/30 gap-2 normal-case text-base"
            onClick={() => setShowModal(true)}
          >
            <span>+</span> Create New Board
          </button>
        </div>

        {/* Boards Grid */}
        {boards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {boards.map((board: Board) => (
              <div
                key={board._id}
                className="group relative h-40 rounded-xl cursor-pointer hover:-translate-y-1 transition-all duration-300 overflow-hidden shadow-md hover:shadow-xl"
                style={{ backgroundColor: board.background || "#0079bf" }}
                onClick={() => navigate(`/board/${board._id}`)}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                <div className="relative h-full p-5 flex flex-col justify-between text-white">
                  <h2 className="text-xl font-bold leading-tight group-hover:scale-105 transition-transform origin-top-left">
                    {board.title}
                  </h2>

                  <div className="flex justify-between items-end opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                    {/* Placeholder for member count or other meta */}
                    <div className="flex -space-x-2">
                      <div className="w-6 h-6 rounded-full bg-white/20 border border-white/30 backdrop-blur-sm" />
                      <div className="w-6 h-6 rounded-full bg-white/20 border border-white/30 backdrop-blur-sm" />
                    </div>
                    <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded backdrop-blur-md">
                      Open ➤
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {/* Create New Board Card (Visual Cue) */}
            <div
              onClick={() => setShowModal(true)}
              className="h-40 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all group"
            >
              <span className="text-4xl text-gray-300 group-hover:text-blue-400 mb-2 font-light transition-colors">
                +
              </span>
              <span className="text-gray-500 font-medium group-hover:text-blue-600 transition-colors">
                Create new board
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100 text-center">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
              <span className="text-4xl">📊</span>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              No boards created yet
            </h3>
            <p className="text-gray-500 max-w-sm mb-8">
              Boards help you organize your tasks and collaborate with your
              team. Create your first board to get started!
            </p>
            <button
              className="btn btn-primary shadow-lg shadow-blue-500/30 gap-2 normal-case"
              onClick={() => setShowModal(true)}
            >
              Create your first board
            </button>
          </div>
        )}
      </div>

      {/* Create Board Modal */}
      {showModal && (
        <div className="modal modal-open backdrop-blur-sm bg-black/30">
          <div className="modal-box w-full max-w-md p-0 overflow-hidden rounded-2xl shadow-2xl">
            <div className="p-6 bg-white">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-2xl text-gray-800">
                  Create Board
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="btn btn-sm btn-circle btn-ghost"
                >
                  ✕
                </button>
              </div>

              <form
                onSubmit={handleCreateBoard}
                className="flex flex-col gap-4"
              >
                <div className="form-control">
                  <label className="label pl-0">
                    <span className="label-text font-semibold text-gray-700">
                      Board Title
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Marketing Campaign"
                    className="input input-bordered w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-lg"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    autoFocus
                  />
                </div>

                <div className="form-control">
                  <label className="label pl-0">
                    <span className="label-text font-semibold text-gray-700">
                      Background
                    </span>
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {[
                      "#0079bf",
                      "#d29034",
                      "#519839",
                      "#b04632",
                      "#89609e",
                    ].map((color) => (
                      <div
                        key={color}
                        className="h-8 rounded cursor-pointer hover:ring-2 ring-offset-2 ring-gray-300 transition-all"
                        style={{ backgroundColor: color }}
                        // Future: Add state selection for color
                        onClick={() => {}}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    Background selection coming soon. Defaulting to Blue.
                  </p>
                </div>

                <div className="modal-action mt-8">
                  <button
                    type="button"
                    className="btn btn-ghost hover:bg-gray-100 normal-case"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`btn btn-primary px-8 normal-case ${
                      creating ? "loading" : ""
                    }`}
                    disabled={creating}
                  >
                    Create Board
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
