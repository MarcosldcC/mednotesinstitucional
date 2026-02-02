"use client"

import Joyride, {
  CallBackProps,
  STATUS,
  ACTIONS,
  EVENTS,
  Step,
} from "react-joyride"
import { useTutorial } from "@/lib/tutorial-context"
import { tutorialSteps } from "@/lib/tutorial-steps"

const joyrideSteps: Step[] = tutorialSteps.map((s) => ({
  target: s.target,
  content: s.content,
  title: s.title,
  placement: s.placement ?? "bottom",
  disableBeacon: s.disableBeacon ?? false,
}))

export function TutorialOverlay() {
  const { runTutorial, skipTutorial, completeTutorial } = useTutorial()

  const handleCallback = (data: CallBackProps) => {
    const { status, action, type } = data

    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      completeTutorial()
    }

    if (type === EVENTS.STEP_AFTER && action === ACTIONS.CLOSE) {
      skipTutorial()
    }
  }

  if (!runTutorial) return null

  return (
    <Joyride
      steps={joyrideSteps}
      run={runTutorial}
      continuous
      showProgress
      showSkipButton
      scrollToFirstStep
      scrollOffset={100}
      spotlightPadding={12}
      callback={handleCallback}
      locale={{
        back: "Voltar",
        close: "Fechar",
        last: "Concluir",
        next: "Próximo passo",
        skip: "Pular tutorial",
      }}
      styles={{
        options: {
          primaryColor: "#166534",
          zIndex: 10000,
          arrowColor: "#fff",
          backgroundColor: "#fff",
          textColor: "#1f2937",
        },
        tooltip: {
          borderRadius: 12,
          padding: "16px 20px",
          maxWidth: "min(360px, calc(100vw - 32px))",
        },
        tooltipContainer: {
          textAlign: "left",
        },
        buttonNext: {
          backgroundColor: "#166534",
        },
        buttonBack: {
          color: "#166534",
        },
        buttonSkip: {
          color: "#6b7280",
        },
      }}
      floaterProps={{
        disableAnimation: false,
        disableFlip: false,
        options: {
          preventOverflow: {
            boundariesElement: "viewport",
            padding: 16,
          },
        },
        styles: {
          floater: {
            filter: "drop-shadow(0 4px 20px rgba(0,0,0,0.15))",
          },
        },
      }}
    />
  )
}
