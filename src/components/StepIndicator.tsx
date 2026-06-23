interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="steps" aria-label="Progress">
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber === currentStep;
        const isComplete = stepNumber < currentStep;

        return (
          <div
            key={step}
            className={`step ${isActive ? 'step-active' : ''} ${isComplete ? 'step-complete' : ''}`}
          >
            <span className="step-number">{stepNumber}</span>
            <span className="step-label">{step}</span>
          </div>
        );
      })}
    </div>
  );
}
