import { useEffect, useRef } from 'react';
import { categoryLabels, copy } from '../content';
import type { Language, Project } from '../types';
import { Icon } from './Icon';

interface ProjectDialogProps {
  project: Project | null;
  language: Language;
  onClose: () => void;
}

export function ProjectDialog({
  project,
  language,
  onClose,
}: ProjectDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const t = copy[language];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!project || !dialog) return;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [project]);

  return (
    <dialog
      ref={dialogRef}
      className="project-dialog"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="project-title"
    >
      {project && (
        <div className="project-dialog-inner">
          <div className="dialog-toolbar">
            <span className="section-kicker" dir="ltr">
              UNIQUE / BRAND EXPLORATION
            </span>
            <button
              className="icon-button"
              onClick={onClose}
              aria-label={t.projectClose}
            >
              <Icon name="close" />
            </button>
          </div>
          <div className="dialog-intro">
            <p className="section-kicker">
              {categoryLabels[project.category][language]} · {t.projectType}
            </p>
            <h2 id="project-title">{project.title[language]}</h2>
            <p>{project.description[language]}</p>
          </div>
          <div className="project-gallery">
            {project.gallery.map((src, index) => (
              <img
                key={src}
                src={src}
                alt={`${project.title[language]} — ${index + 1}`}
                width="1200"
                height="800"
                loading={index === 0 ? 'eager' : 'lazy'}
              />
            ))}
          </div>
          <div className="project-deliverables">
            <h3>{t.deliverables}</h3>
            {project.deliverables[language].map((text) => (
              <span key={text}>
                <Icon name="check" />
                {text}
              </span>
            ))}
          </div>
          <a className="button button-purple" href="#contact" onClick={onClose}>
            {t.projectCta}
            <Icon />
          </a>
          <p className="work-note">{t.workNote}</p>
        </div>
      )}
    </dialog>
  );
}
