import { useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { formatDateTime, formatNumber } from "../../../utils/formatters";
import {
  clearManagerMessage,
  deleteManagerFile,
  fetchManagerFiles,
  uploadManagerFiles,
} from "../slices/managerSlice";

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

function getFileDownloadUrl(file) {
  return file.downloadUrl || file.fileUrl || file.url || "";
}

function ManagerFilesPage({ mode = "team" }) {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.auth.profile);
  const authEmpId = useAppSelector((state) => state.auth.empId);
  const managerEmpId = profile?.empId || authEmpId;
  const files = useAppSelector((state) => state.manager.files.items);
  const message = useAppSelector((state) => state.manager.files.message);
  const error = useAppSelector((state) => state.manager.files.error);
  const loading = useAppSelector((state) => state.manager.files.status) === "loading";

  useEffect(() => {
    dispatch(fetchManagerFiles());
  }, [dispatch]);

  useEffect(() => {
    if (!message) {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      dispatch(clearManagerMessage("files"));
    }, 3000);

    return () => window.clearTimeout(timeout);
  }, [dispatch, message]);

  const visibleFiles = useMemo(() => {
    if (mode === "personal") {
      return files.filter((file) => Number(file.uploadedByEmpId) === Number(managerEmpId));
    }

    return files;
  }, [files, managerEmpId, mode]);

  const totals = useMemo(() => {
    const totalSize = visibleFiles.reduce((sum, file) => sum + Number(file.fileSize || 0), 0);
    return {
      totalFiles: visibleFiles.length,
      totalSize,
    };
  }, [visibleFiles]);

  const handleUpload = async (event) => {
    const selectedFiles = Array.from(event.target.files ?? []);

    if (!selectedFiles.length) {
      return;
    }

    try {
      await dispatch(uploadManagerFiles({ files: selectedFiles, managerEmpId })).unwrap();
      await dispatch(fetchManagerFiles()).unwrap();
    } catch {
      // handled in slice state
    } finally {
      event.target.value = "";
    }
  };

  const handleDownload = (file) => {
    const downloadUrl = getFileDownloadUrl(file);

    if (downloadUrl) {
      window.open(downloadUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleDelete = async (fileId) => {
    try {
      await dispatch(deleteManagerFile(fileId)).unwrap();
      await dispatch(fetchManagerFiles()).unwrap();
    } catch {
      // handled in slice state
    }
  };

  return (
    <div id="mgrFilesSection" className={`mf-page mf-page--${mode}`}>
      <div className="mgr-page-banner mf-page-banner">
        <h1 className="mgr-banner-title">{mode === "personal" ? "Personal Files" : "Team Files"}</h1>
        <p className="mgr-banner-sub">
          {mode === "personal"
            ? "Upload, download, and manage your own documents"
            : "Shared team documents with upload, download, and delete"}
        </p>
      </div>

      {message ? <div className="admin-inline-success">{message}</div> : null}
      {error ? <div className="admin-inline-error">{error}</div> : null}

      <div className="mf-toolbar">
        <div className="mf-counts">
          <span className="mf-pill">
            {totals.totalFiles} file{totals.totalFiles === 1 ? "" : "s"}
          </span>
          <span className="mf-pill">{formatFileSize(totals.totalSize)}</span>
        </div>
        <div className="mf-actions">
          <label className="mf-btn mf-btn-primary">
            Upload Files
            <input type="file" multiple hidden onChange={handleUpload} />
          </label>
        </div>
      </div>

      {loading ? <div className="state-row">Loading files...</div> : null}

      {!loading ? (
        <div className="mf-table-wrap">
          <table className="mf-table">
            <thead>
              <tr>
                <th>File Name</th>
                <th>Type</th>
                <th>Size</th>
                <th>Uploaded On</th>
                {mode === "team" ? <th>Uploaded By</th> : null}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="mfTableBody">
              {visibleFiles.length ? (
                visibleFiles.map((file) => (
                  <tr key={file.fileId}>
                    <td>{file.fileName}</td>
                    <td>{file.contentType || "Unknown"}</td>
                    <td>{formatFileSize(file.fileSize)}</td>
                    <td>{formatDateTime(file.uploadedAt)}</td>
                    {mode === "team" ? <td>{file.uploadedByName || "Unknown"}</td> : null}
                    <td>
                      <div className="mf-actions-col">
                        <button className="mf-mini mf-download" type="button" onClick={() => handleDownload(file)}>
                          Download
                        </button>
                        <button className="mf-mini mf-delete" type="button" onClick={() => handleDelete(file.fileId)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={mode === "team" ? 6 : 5} className="mf-empty">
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

export default ManagerFilesPage;
