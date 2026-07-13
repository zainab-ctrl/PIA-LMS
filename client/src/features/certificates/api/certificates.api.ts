import api from "@/services/axios";

export interface CertificateItem {
  id: number;
  title: string;
  courseTitle?: string;
  status: string;
  issuedAt?: string | null;
  userId?: number;
  userName?: string;
}

export const getCertificates = async () => {
  const res = await api.get("/certificates");
  return res.data as CertificateItem[];
};

export const issueCertificate = async (data: { userId: number; courseId: number; title: string }) => {
  const res = await api.post("/certificates", data);
  return res.data;
};
