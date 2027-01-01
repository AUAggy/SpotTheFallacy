import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { FeedbackPanel } from "@/components/training/FeedbackPanel";
import { enhancedQuestions } from "@/data/enhancedData";

// Use a real question from the dataset so getFallacyByName resolves.
const question = enhancedQuestions[0];
const wrongOption =
  question.options.find(o => o !== question.correct_answer) ?? "Some wrong answer";

describe("FeedbackPanel", () => {
  it("shows the green first-try state for a correct first attempt", () => {
    render(
      <FeedbackPanel
        question={question}
        attempts={1}
        isCorrect={true}
        selectedAnswer={question.correct_answer}
        onContinue={() => {}}
      />
    );

    expect(screen.getByText(/Right, first try/i)).toBeInTheDocument();
    expect(screen.queryByText(/Not quite/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Time's up/i)).not.toBeInTheDocument();
  });

  it("shows the retry state for a correct answer after multiple attempts", () => {
    render(
      <FeedbackPanel
        question={question}
        attempts={3}
        isCorrect={true}
        selectedAnswer={question.correct_answer}
        onContinue={() => {}}
      />
    );

    expect(screen.getByText(/Right, in 3 tries/i)).toBeInTheDocument();
    expect(screen.queryByText(/Right, first try/i)).not.toBeInTheDocument();
  });

  // Regression test: in challenge mode a wrong answer also has attempts === 1,
  // which used to render the green "Excellent! First try!" success screen.
  it("shows the red wrong-answer state (not success) for a wrong first attempt", () => {
    render(
      <FeedbackPanel
        question={question}
        attempts={1}
        isCorrect={false}
        selectedAnswer={wrongOption}
        onContinue={() => {}}
      />
    );

    expect(screen.getByText(/Not quite/i)).toBeInTheDocument();
    expect(screen.queryByText(/Right, first try/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/tries/i)).not.toBeInTheDocument();

    // It must state the correct fallacy, not celebrate.
    expect(screen.getByText(question.correct_answer)).toBeInTheDocument();

    // It must show what the user picked.
    expect(screen.getByText(/You picked/i)).toBeInTheDocument();
    expect(screen.getByText(`You picked ${wrongOption}`)).toBeInTheDocument();
  });

  it("shows the time's-up state when the timer expires", () => {
    render(
      <FeedbackPanel
        question={question}
        attempts={1}
        isCorrect={false}
        timedOut={true}
        selectedAnswer={null}
        onContinue={() => {}}
      />
    );

    expect(screen.getByText(/Time's up/i)).toBeInTheDocument();
    expect(screen.queryByText(/Right, first try/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/You picked/i)).not.toBeInTheDocument();
  });

  it("never shows success styling for a wrong answer", () => {
    const { container } = render(
      <FeedbackPanel
        question={question}
        attempts={1}
        isCorrect={false}
        selectedAnswer={wrongOption}
        onContinue={() => {}}
      />
    );

    expect(container.querySelector("article")).toHaveAttribute("data-outcome", "wrong");
    const heading = screen.getByText(/Not quite/i);
    expect(heading).toHaveClass("text-destructive");
    expect(heading).not.toHaveClass("text-success");
    expect(heading).toHaveFocus();
  });

  it("keeps the scenario on screen", () => {
    render(<FeedbackPanel question={question} attempts={1} isCorrect={true} onContinue={() => {}} />);
    expect(screen.getByText(question.question)).toBeInTheDocument();
  });
});
