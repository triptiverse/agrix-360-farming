import React, { useEffect, useState } from "react";
import axios from "axios";
import authHeader from "../../services/auth-header";

const MachineHistory = () => {
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const formatDateTime = (value, showNotProvided = false) => {
    if (!value) return showNotProvided ? "Not provided" : "N/A";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return showNotProvided ? "Not provided" : "N/A";
    return d.toLocaleString();
  };

  useEffect(() => {
    const BaseAPI = process.env.REACT_APP_SERVER_URL || "http://localhost:8081";

    axios
      .get(`${BaseAPI}/api/machine-history`, { headers: authHeader() })
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : [];
        console.log("Machine history data:", data); // Debug log
        if (data.length > 0) {
          console.log("First record structure:", {
            machineId: data[0].machineId,
            machineIdType: typeof data[0].machineId,
            machineIdIsObject: typeof data[0].machineId === "object" && data[0].machineId !== null,
            hasImplementCode: data[0].machineId?.implementCode
          });
        }
        setHistoryData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch machine history:", err);
        console.error("Error details:", err.response?.data || err.message);
        setError("Failed to load machine history data");
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="container mt-4 text-center">
        <div className="spinner-border" role="status"></div>
        <p className="mt-2">Loading machine history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <h2>Machine History</h2>
      {historyData.length === 0 ? (
        <div className="alert alert-info">No history records found.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered table-striped" style={{ tableLayout: "auto", width: "100%" }}>
            <thead className="table-dark">
              <tr>
                <th style={{ minWidth: "120px" }}>Machine Code</th>
                <th style={{ minWidth: "180px" }}>Start Time</th>
                <th style={{ minWidth: "180px" }}>Stop Time</th>
                <th style={{ minWidth: "200px" }}>Location</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {historyData.map((record, index) => {
                // Backend should provide machineCode field directly
                // Use it if available, otherwise show "N/A"
                const machineCode = record.machineCode || "N/A";

                return (
                  <tr key={record._id || index}>
                    <td style={{ fontWeight: "500" }}>{machineCode}</td>
                    <td>{formatDateTime(record.startTime)}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{formatDateTime(record.stopTime, true)}</td>
                    <td>{record.location || "N/A"}</td>
                    <td>{record.remarks || "N/A"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MachineHistory;