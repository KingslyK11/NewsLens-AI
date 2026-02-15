import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../styles/analyze.css";

export const Analyze = () => {

  const token = localStorage.getItem("token");
  const isLoggedIn = !!token;

  const navigate = useNavigate();
  const location = useLocation();

  const MAX_FREE_USES = 2;

  const [usage, setUsage] = useState(0);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Load free usage
  useEffect(() => {
    const storedUsage = localStorage.getItem("usageCount");
    if (storedUsage) {
      setUsage(Number(storedUsage));
    }
  }, []);

  // Load analysis from history click
  useEffect(() => {
    if (location.state?.analysis) {
      setResult(location.state.analysis);
    }
  }, [location.state]);

  const handleAnalyze = async () => {

    if (!url) {
      setError("Please enter a URL");
      return;
    }

    // ✅ FREEMIUM LOGIC
    if (!isLoggedIn && usage >= MAX_FREE_USES) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.post(
        "http://localhost:5000/api/analyze",
        { url },
        isLoggedIn
          ? {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          : {}
      );

      setResult(response.data);

      // update free usage
      if (!isLoggedIn) {
        const newUsage = usage + 1;
        setUsage(newUsage);
        localStorage.setItem("usageCount", newUsage);
      }

    } catch (err) {
      setError("Analysis failed. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div className="analyze-container">
      <div className="analyze-card">

        <h2 className="analyze-title">Analyze News Article</h2>

        <input
          type="text"
          placeholder="Paste news article URL"
          className="analyze-input"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />

        <button
          className="analyze-button"
          onClick={handleAnalyze}
        >
          Analyze
        </button>

        {loading && <p>Analyzing article...</p>}
        {error && <p className="error-message">{error}</p>}

        {result && (
          <div className="result-box">

            {/* ================= TITLE ================= */}
            <h3 className="result-title">{result.title}</h3>

            {/* ================= BIAS SECTION ================= */}
            {result.key_points && result.bias_analysis && (
              <div className="bias-section">

                <h4>Bias Analysis</h4>
                <p className="bias-text">{result.bias_analysis}</p>

                {(() => {

                  const text = result.key_points.join(" ");
                  const names =
                    text.match(/[A-Z][a-z]+ [A-Z][a-z]+/g) || [];

                  const uniqueNames = [...new Set(names)].slice(0, 2);

                  const leftName = uniqueNames[0] || "Side A";
                  const rightName = uniqueNames[1] || "Side B";

                  let percentage = 0;

                  if (result.bias_analysis.toLowerCase().includes(leftName.toLowerCase())) {
                    percentage = -70;
                  } else if (result.bias_analysis.toLowerCase().includes(rightName.toLowerCase())) {
                    percentage = 70;
                  } else {
                    percentage = 0;
                  }

                  return (
                    <div className="bias-wrapper">

                      <div className="bias-header">
                        <span>{leftName}</span>
                        <span>{rightName}</span>
                      </div>

                      <div className="bias-bar">

                        <div
                          className="bias-fill"
                          style={{
                            left: percentage >= 0 ? "50%" : `${50 + percentage / 2}%`,
                            width: `${Math.abs(percentage) / 2}%`
                          }}
                        ></div>

                        <div
                          className="bias-indicator"
                          style={{
                            left: `${50 + percentage / 2}%`
                          }}
                        ></div>

                      </div>

                      <div className="bias-percentage">
                        {percentage === 0
                          ? "Neutral"
                          : `${Math.abs(percentage)}% toward ${
                              percentage < 0 ? leftName : rightName
                            }`}
                      </div>

                    </div>
                  );
                })()}

              </div>
            )}

            {/* ================= KEY POINTS ================= */}
            {result.key_points && (
              <div className="keypoints-section">
                <h4>Top 5 Key Points</h4>
                <ul className="keypoints-list">
                  {result.key_points.map((point, index) => (
                    <li key={index}>{point}</li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        )}

        {!isLoggedIn && (
          <p className="usage-info">
            Free uses remaining: {MAX_FREE_USES - usage}
          </p>
        )}

      </div>
    </div>
  );
};
