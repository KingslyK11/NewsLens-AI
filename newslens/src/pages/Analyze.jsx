
import axios from "axios";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/analyze.css";
import { useLocation } from "react-router-dom";


export const Analyze = () => {

    const token = localStorage.getItem("token");
    const isLoggedIn = !!token;

    const location = useLocation();

    const navigate = useNavigate();
    const MAX_FREE_USES = 2;

    const [usage, setUsage] = useState(0);
    const [url, setUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");


    useEffect(() => {
        const storedUsage = localStorage.getItem("usageCount");

        if (storedUsage) {
            setUsage(Number(storedUsage));
        }
    }, []);

    useEffect(() => {
        if (location.state?.analysis) {
            setResult(location.state.analysis);
        }
    }, [location.state]);

    if (!isLoggedIn) {
        navigate("/login");
        return;
    }

    const handleAnalyze = async () => {

        if (!url) {
            setError("Please enter a URL");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await axios.post(
                "http://localhost:5000/api/analyze",
                { url },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );


            setResult(response.data);
            setLoading(false);
            console.log("Sending request...")

        } catch (err) {
            setLoading(false);
            setError("Analysis failed. Please try again.");
        }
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
                <br />
                {loading && <p>Analyzing article...</p>}

                {error && <p className="error-message">{error}</p>}

                {result && (
                    <div className="result-box">
                        <div className="bias-section">
                            <h4>Bias Analysis</h4>
                            <p className="bias-text">{result.bias_analysis}</p>

                            {(() => {
                                const names =
                                    result.key_points.join(" ").match(/[A-Z][a-z]+ [A-Z][a-z]+/g) || [];

                                const uniqueNames = [...new Set(names)].slice(0, 2);

                                const leftName = uniqueNames[0] || "Side A";
                                const rightName = uniqueNames[1] || "Side B";

                                let percentage = 0; // -100 (left) to +100 (right)

                                if (result.bias_analysis.toLowerCase().includes("critical of")) {
                                    percentage = -60; // critical of first person = toward second
                                }
                                else if (result.bias_analysis.toLowerCase().includes("support")) {
                                    percentage = 60;
                                }
                                else {
                                    percentage = 0; // neutral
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
                                                : `${Math.abs(percentage)}% toward ${percentage < 0 ? leftName : rightName
                                                }`}
                                        </div>

                                    </div>
                                );
                            })()}
                        </div>
                        <h3 className="result-title">
                            {result.title}
                        </h3>

                        <div className="keypoints-section">
                            <h4>Top 5 Key Points</h4>
                            <ul className="keypoints-list">
                                {result.key_points.map((point, index) => (
                                    <li key={index}>{point}</li>
                                ))}
                            </ul>
                        </div>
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
