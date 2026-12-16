'use client';

import { VscCheck, VscCircleLarge, VscMortarBoard } from 'react-icons/vsc';

import { useEditorActions } from '@/lib/editorTabs';
import {
  WALKTHROUGH_STEPS,
  resetWalkthrough,
  useWalkthrough,
  type WalkthroughStep,
} from '@/lib/walkthrough';
import { openPalette, showPanel, showSideView } from '@/lib/workbench';

import styles from '@/styles/HomePage.module.css';

const Walkthrough = () => {
  const completed = useWalkthrough();
  const editor = useEditorActions();
  const done = completed.length;
  const total = WALKTHROUGH_STEPS.length;

  const run: Record<WalkthroughStep, () => void> = {
    about: () => editor.open('/about', { pin: true }),
    projects: () => editor.open('/projects', { pin: true }),
    palette: () => openPalette('commands'),
    theme: () => openPalette('themes'),
    search: () => showSideView('search', { focus: true }),
    terminal: () => showPanel('terminal'),
  };

  return (
    <div className={styles.walkthrough}>
      <div className={styles.walkthroughHeader}>
        <VscMortarBoard size={20} className={styles.walkthroughIcon} aria-hidden />
        <div>
          <h3 className={styles.walkthroughTitle}>Tour the portfolio</h3>
          <p className={styles.walkthroughDescription}>
            {done === total
              ? 'All done. Thanks for looking around!'
              : 'A few things worth trying while you’re here.'}
          </p>
        </div>
      </div>
      <div
        className={styles.progress}
        role="progressbar"
        aria-label="Tour progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
      >
        <span style={{ transform: `scaleX(${done / total})` }} />
      </div>
      <ol className={styles.steps}>
        {WALKTHROUGH_STEPS.map(step => {
          const isDone = completed.includes(step.id);
          return (
            <li key={step.id}>
              <button
                type="button"
                className={`${styles.step} ${isDone ? styles.stepDone : ''}`}
                onClick={run[step.id]}
              >
                <span className={styles.stepCheck} aria-hidden>
                  {isDone ? <VscCheck size={12} /> : <VscCircleLarge size={14} />}
                </span>
                <span className={styles.stepText}>
                  <span className={styles.stepTitle}>
                    {step.title}
                    <span className="visually-hidden">{isDone ? ' (done)' : ''}</span>
                  </span>
                  <span className={styles.stepDescription}>{step.description}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {done > 0 && (
        <button type="button" className={styles.reset} onClick={resetWalkthrough}>
          Reset progress
        </button>
      )}
    </div>
  );
};

export default Walkthrough;
