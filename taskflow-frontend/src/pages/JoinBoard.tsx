import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function JoinBoard() {
  const { shareToken } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(true);

  useEffect(() => {
    const joinBoard = async () => {
      try {
        const response = await api.get(`/boards/share/${shareToken}`);
        navigate(`/board/${response.data.boardId}`);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to join board");
        setJoining(false);
      }
    };

    if (shareToken) {
      joinBoard();
    }
  }, [shareToken, navigate]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-xl shadow-lg text-center max-w-md">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold mb-2">Unavailable</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/dashboard")}
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <span className="loading loading-spinner loading-lg text-primary mb-4"></span>
        <h2 className="text-xl font-semibold text-gray-700">
          Joining Board...
        </h2>
      </div>
    </div>
  );
}
