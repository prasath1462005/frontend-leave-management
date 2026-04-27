import api from "../../../api/axios";

export const fileService = {
  getFiles: async () => {
    const response = await api.get("/files");
    return response.data;
  },

  uploadFile: async ({ file, uploadedByEmpId }) => {
    const formData = new FormData();
    formData.append("file", file);

    if (uploadedByEmpId) {
      formData.append("uploadedByEmpId", uploadedByEmpId);
    }

    const response = await api.post("/files/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },

  deleteFile: async (fileId) => {
    const response = await api.delete(`/files/${fileId}`);
    return response.data;
  },

  exportAnalytics: async (payload) => {
    const response = await api.post("/files/export/analytics", payload, {
      responseType: "blob",
    });

    return response.data;
  },
};
