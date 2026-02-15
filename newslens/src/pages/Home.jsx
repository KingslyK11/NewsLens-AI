import { Link, useNavigate } from "react-router-dom";
import "../styles/home.css";
import { useState, useEffect } from "react";
import axios from "axios";

export const Home = () => {

  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const isLoggedIn = !!token;

  const [showMenu, setShowMenu] = useState(false);
  const [history, setHistory] = useState([]);

  // ✅ Fetch history only if logged in
  useEffect(() => {

    const fetchHistory = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/history",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setHistory(response.data);

      } catch (error) {
        console.log("Failed to load history");
      }
    };

    if (isLoggedIn) {
      fetchHistory();
    }

  }, [isLoggedIn, token]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="home-wrapper">

      {/* ================= NAVBAR ================= */}
      <nav className="navbar">
        <div className="nav-container">
          <h1 className="logo">NewsLens AI</h1>

          <div className="nav-links">
            {isLoggedIn ? (
              <div className="profile-wrapper">

                <div
                  className="profile-icon"
                  onClick={() => setShowMenu(!showMenu)}
                >
                  {localStorage.getItem("userName")?.charAt(0).toUpperCase()}
                </div>

                {showMenu && (
                  <div className="dropdown">
                    <p><strong>{localStorage.getItem("userName")}</strong></p>
                    <p>{localStorage.getItem("userEmail")}</p>
                    <button onClick={handleLogout}>Logout</button>
                  </div>
                )}

              </div>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/signup">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ================= HERO SECTION ================= */}
      <div className="hero-container">

        <h2 className="hero-title">
          Understand News Bias Instantly
        </h2>

        <p className="hero-text">
          Paste any news article link and get AI-powered bias detection,
          summary, and key insights in seconds.
        </p>

        <div className="hero-buttons">
          <Link to="/analyze" className="primary-btn">
            {isLoggedIn ? "Analyze Now" : "Try Free"}
          </Link>

          {!isLoggedIn && (
            <Link to="/signup" className="secondary-btn">
              Get Started
            </Link>
          )}
        </div>

      </div>

      {/* ================= HISTORY SECTION ================= */}
      {isLoggedIn && history.length > 0 && (
        <div className="history-section">
          <h3>Your Recent Analyses</h3>

          <div className="history-grid">
            {history.map((item) => (
              <div key={item._id} className="history-card">

                <div
                  className="history-content"
                  onClick={() =>
                    navigate("/analyze", { state: { analysis: item } })
                  }
                >
                  <h4>{item.title}</h4>
                  <p className="history-date">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>

                <button
                  className="delete-btn"
                  onClick={async (e) => {
                    e.stopPropagation();

                    await axios.delete(
                      `http://localhost:5000/api/history/${item._id}`,
                      {
                        headers: {
                          Authorization: `Bearer ${token}`,
                        },
                      }
                    );

                    setHistory(
                      history.filter((h) => h._id !== item._id)
                    );
                  }}
                >
                  ✕
                </button>

              </div>
            ))}
          </div>
        </div>
      )}
      {isLoggedIn && history.length === 0 && (
  <div className="empty-history">
    <h3>No analyses yet</h3>
    <p>Start analyzing articles to see your history here.</p>
  </div>
)}


    </div>
  );
};
