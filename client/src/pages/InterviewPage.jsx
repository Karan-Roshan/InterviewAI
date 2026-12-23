// Interview page (/interview/:id): shows the live interview for that id.
import { useParams } from "react-router-dom";
import { InterviewRoom } from "../components/interview/InterviewRoom.jsx";

// Reads the id from the URL and renders the interview room.
export default function InterviewPage() {
  const { id } = useParams();
  return <InterviewRoom key={id} sessionId={id} />;
}
