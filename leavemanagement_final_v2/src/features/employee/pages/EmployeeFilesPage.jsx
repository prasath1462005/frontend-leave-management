import { useEffect, useMemo, useState } from "react";
import { useAppSelector } from "../../../hooks/redux";
import { employeeService } from "../services/employeeService";
import { formatDateTime, formatNumber } from "../../../utils/formatters";

function formatFileSize(bytes) {
  const value = Number(bytes || 0);

  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${formatNumber(value / 1024)} KB`;
  }

  return `${formatNumber(value / (1024 * 1024))} MB`;
}

function EmployeeFilesPage() {
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const employeeEmpId = profile?.empId || authEmpId;
  const [files, setFiles] = useState([]);
  const [tab, setTab] = useState("personal");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const fileData = await employeeService.getFiles();
      setFiles(fileData ?? []);
    } catch (error) {
      setFeedback({ type: "error", text: error?.message || "Unable to load files." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, []);

  const personalFiles = useMemo(
    () => files.filter((file) => Number(file.uploadedByEmpId) === Number(employeeEmpId)),
    [employeeEmpId, files]
  );

  const teamFiles = useMemo(
    () => files.filter((file) => Number(file.uploadedByEmpId) !== Number(employeeEmpId)),
    [employeeEmpId, files]
  );

  const currentFiles = tab === "personal" ? personalFiles : teamFiles;

  const handleUpload = async (event) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    if (!selectedFiles.length) {
      return;
    }

    setUploading(true);
    try {
      await Promise.all(
        selectedFiles.map((file) =>
          employeeService.uploadFile({
            file,
            uploadedByEmpId: employeeEmpId,
          })
        )
      );
      setFeedback({ type: "success", text: "Files uploaded successfully." });
      await loadFiles();
    } catch (error) {
      setFeedback({ type: "error", text: error?.message || "Unable to upload files." });
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div id="empFilesSection">
      <div className="mgr-page-banner">
        <h1 className="mgr-banner-title">My Files</h1>
        <p className="mgr-banner-sub">Upload personal documents and review shared team files</p>
      </div>

      {feedback ? <div className={`profile-inline-alert ${feedback.type}`}>{feedback.text}</div> : null}

      <div className="efile-tabs">
        <button type="button" className={tab === "personal" ? "active" : ""} onClick={() => setTab("personal")}>
          Personal Files
        </button>
        <button type="button" className={tab === "team" ? "active" : ""} onClick={() => setTab("team")}>
          Team Files
        </button>
      </div>

      {tab === "personal" ? (
        <label className="efile-upload-card">
          <input type="file" multiple hidden onChange={handleUpload} />
          <strong>{uploading ? "Uploading..." : "Upload Files"}</strong>
          <span>Choose one or more files to add to your personal file space</span>
        </label>
      ) : null}

      {loading ? <div className="state-row">Loading your files...</div> : null}

      {!loading ? (
        <div className="efile-table-wrap">
          <div className="efile-toolbar">
            <span>{currentFiles.length} file{currentFiles.length === 1 ? "" : "s"}</span>
            <span>
              {formatFileSize(currentFiles.reduce((sum, file) => sum + Number(file.fileSize || 0), 0))}
            </span>
          </div>

          <table className="efile-table">
            <thead>
              <tr>
                <th>File Name</th>
                <th>Type</th>
                <th>Size</th>
                <th>{tab === "personal" ? "Uploaded" : "Shared By"}</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {currentFiles.length ? (
                currentFiles.map((file) => (
                  <tr key={file.fileId}>
                    <td>{file.fileName}</td>
                    <td>{file.contentType || "Unknown"}</td>
                    <td>{formatFileSize(file.fileSize)}</td>
                    <td>{tab === "personal" ? formatDateTime(file.uploadedAt) : file.uploadedByName || "Unknown"}</td>
                    <td>
                      {tab === "personal"
                        ? "Download and delete are not available because the provided backend does not expose employee file actions for them."
                        : "Shared file details only. Download endpoint is not available in the provided backend."}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="state-row">
                    No files found for this section.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

export default EmployeeFilesPage;
