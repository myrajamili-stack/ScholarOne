import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import CareerAssessment from "../../components/CareerAssessment";
import StudentAdvisorQuiz from "../../components/StudentAdvisorQuiz";
import "../../styles/student-pathway.css";

export default function QuizAssessmentPage() {
  const { quizId } = useParams();
  const heading = useRef<HTMLHeadingElement>(null);
  const advisorQuizId = quizId && /^\d+$/.test(quizId) ? Number(quizId) : null;
  const invalidQuiz = quizId !== undefined && (!Number.isSafeInteger(advisorQuizId) || !advisorQuizId);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, [quizId]);

  return <section className="spq-assessment-page">
    <header className="spq-assessment-header">
      <div>
        <Link to="/pathway-quiz">← Back to Pathway Quizzes</Link>
        <h1 ref={heading} tabIndex={-1}>{quizId ? "Advisor Pathway Quiz" : "Career Assessment"}</h1>
        <p>Complete your assessment and review your results here.</p>
      </div>
    </header>
    {invalidQuiz ? <p role="alert">This quiz link is invalid. Return to Pathway Quizzes to choose an assessment.</p>
      : advisorQuizId ? <StudentAdvisorQuiz key={advisorQuizId} quizId={advisorQuizId} onSaved={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
        : <CareerAssessment />}
    <Link className="spq-assessment-return" to="/pathway-quiz">← Back to Pathway Quizzes</Link>
  </section>;
}
