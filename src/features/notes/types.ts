export interface CareerNote {
  id: string;
  jobId: string | null;
  title: string;
  content: string;
  creationTime: string;
  lastModificationTime: string | null;
}

export interface CareerNoteSaveInput {
  title: string;
  content: string;
  jobId: string | null;
}
