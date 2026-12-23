// Report page (/interview/:id/report): scores and feedback for one interview.
import { useParams } from "react-router-dom";
import { ReportView } from "../components/report/ReportView.jsx";

// Reads the id from the URL and renders the report.
export default function ReportPage() {
  const { id } = useParams();
  return <ReportView key={id} sessionId={id} />;
}
