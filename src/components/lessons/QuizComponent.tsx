import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, RefreshCcw } from 'lucide-react';

interface Question {
    question: string;
    options: string[];
    correctAnswer: string;
    explanation?: string;
}

interface QuizProps {
    questions: Question[];
    onComplete: (score: number) => void;
    isCompleted: boolean;
}

export default function QuizComponent({ questions, onComplete, isCompleted }: QuizProps) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isChecked, setIsChecked] = useState(false);
    const [score, setScore] = useState(0);
    const [quizFinished, setQuizFinished] = useState(isCompleted);

    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion) return <div>Quiz Error</div>;

    const handleCheck = () => {
        if (!selectedOption) return;

        const correct = selectedOption === currentQuestion.correctAnswer;
        if (correct) setScore(s => s + 1);

        setIsChecked(true);
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(i => i + 1);
            setSelectedOption(null);
            setIsChecked(false);
        } else {
            // Finish
            setQuizFinished(true);
            const finalScore = score + (selectedOption === currentQuestion.correctAnswer ? 1 : 0);
            const percentage = (finalScore / questions.length) * 100;
            onComplete(percentage); // Callback with percentage
        }
    };

    if (quizFinished) {
        return (
            <div className="text-center p-8 bg-white rounded-3xl border-2 border-indigo-100">
                <h2 className="text-3xl font-bold mb-4">Quiz Complete!</h2>
                <div className="text-6xl font-black text-indigo-500 mb-6">
                    {Math.round((score / questions.length) * 100)}%
                </div>
                <p className="text-gray-500 mb-6">
                    {score >= (questions.length * 0.7)
                        ? "Great job! You've passed the Unit Exam."
                        : "Almost there! Review the unit and try again."}
                </p>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-3xl border-2 border-gray-100 shadow-sm">
            <div className="mb-6 flex justify-between text-gray-400 font-bold uppercase tracking-widest text-xs">
                <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
                <span>Score: {score}</span>
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-8">{currentQuestion.question}</h3>

            <div className="grid gap-3 mb-8">
                {currentQuestion.options.map((option) => (
                    <motion.button
                        key={option}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => !isChecked && setSelectedOption(option)}
                        disabled={isChecked}
                        className={`w-full p-4 rounded-xl border-2 text-left text-lg font-medium transition-all
                            ${isChecked
                                ? option === currentQuestion.correctAnswer
                                    ? 'bg-green-100 border-green-500 text-green-700'
                                    : option === selectedOption
                                        ? 'bg-red-50 border-red-200 text-red-500'
                                        : 'bg-white border-gray-100 text-gray-300'
                                : selectedOption === option
                                    ? 'bg-blue-50 border-blue-500 text-blue-700'
                                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                            }
                        `}
                    >
                        {option}
                        {isChecked && option === currentQuestion.correctAnswer && <Check className="inline ml-2 w-5 h-5" />}
                    </motion.button>
                ))}
            </div>

            {isChecked ? (
                <div className={`p-4 rounded-xl mb-6 ${selectedOption === currentQuestion.correctAnswer ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                    <div className="font-bold mb-1">{selectedOption === currentQuestion.correctAnswer ? 'Correct!' : 'Incorrect'}</div>
                    <div className="text-sm">{currentQuestion.explanation}</div>
                </div>
            ) : null}

            <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={isChecked ? handleNext : handleCheck}
                disabled={!selectedOption}
                className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all
                    ${!selectedOption
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : isChecked
                            ? 'bg-indigo-500 text-white shadow-lg hover:bg-indigo-400'
                            : 'bg-green-500 text-white shadow-lg hover:bg-green-400'
                    }
                `}
            >
                {isChecked ? (currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz') : 'Check Answer'}
            </motion.button>
        </div>
    );
}
