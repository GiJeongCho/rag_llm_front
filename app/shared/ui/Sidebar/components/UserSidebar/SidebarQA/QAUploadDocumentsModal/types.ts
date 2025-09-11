export type UploadItem = {
  id: string;
  file: File;
  name: string;
  status: "ready" | "uploading" | "success" | "error";
};

export type ServerDocument = {
  id?: string;
  title: string;
};
