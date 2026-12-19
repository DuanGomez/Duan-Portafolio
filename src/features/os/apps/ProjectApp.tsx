import type { Project } from '@/content';
import { ChipList, LinkButton } from '@/shared';
import s from './apps.module.css';

export const ProjectApp = ({ project }: { project: Project }) => (
  <>
    <p className={s.kicker}>{project.kind}</p>
    <h3 className={s.title}>{project.name}</h3>
    <p className={s.text}>{project.description}</p>
    <ul className={s.list}>
      {project.highlights.map((h) => (
        <li key={h}>{h}</li>
      ))}
    </ul>
    <ChipList items={project.tech} label="Tecnologías" />
    <div className={s.actions}>
      <LinkButton variant="primary" href={project.demoUrl}>
        Ver demo en vivo
      </LinkButton>
      <LinkButton href={project.codeUrl}>Código</LinkButton>
    </div>
  </>
);
