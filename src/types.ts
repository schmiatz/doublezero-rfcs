export interface RFC {
  filename: string;
  title: string;
  status: string;
  content: string;
  rfcNumber: string;
}

export interface RFCsByStatus {
  [status: string]: RFC[];
}

