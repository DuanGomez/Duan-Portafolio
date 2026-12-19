import { useState } from 'react';
import { profile } from '@/content';
import { ChipList, LinkButton } from '@/shared';
import s from './apps.module.css';

export const WelcomeApp = () => (
  <>
    <h3 className={s.title}>Hola, soy Duan.</h3>
    <p className={s.kicker}>{profile.role}</p>
    <p className={s.text}>
      Desarrollador full-stack en {profile.city}. {profile.intro}
    </p>
    <ul className={s.stats}>
      {profile.stats.map((st) => (
        <li key={st.label}>
          <b>{st.value}</b>
          <span>{st.label}</span>
        </li>
      ))}
    </ul>
    <p className={s.text}>
      Abre cualquier ícono, arrastra las ventanas o escribe <b>ayuda</b> en la terminal.
    </p>
  </>
);

export const AboutApp = () => (
  <>
    <h3 className={s.title}>Aprendo rápido, entrego con cuidado.</h3>
    {profile.about.map((p) => (
      <p className={s.text} key={p}>
        {p}
      </p>
    ))}
    <ChipList items={profile.skills} label="Habilidades" />
  </>
);

export const ExperienceApp = () => (
  <ul className={s.timeline}>
    {profile.experience.map((e) => (
      <li key={e.org}>
        <small>{e.period}</small>
        <h4>
          {e.title} · {e.org}
        </h4>
        <p>{e.summary}</p>
      </li>
    ))}
    {profile.education.map((e) => (
      <li key={e.degree}>
        <small>{e.status}</small>
        <h4>{e.degree}</h4>
        <p>{e.school}</p>
      </li>
    ))}
  </ul>
);

export const ContactApp = () => {
  const [status, setStatus] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus('Correo copiado.');
    } catch {
      setStatus(`Cópialo a mano: ${profile.email}`);
    }
  };
  return (
    <>
      <h3 className={s.title}>Hablemos.</h3>
      <p className={s.text}>¿Tienes una vacante o un proyecto en mente? Escríbeme y te respondo pronto.</p>
      <p className={s.text}>
        <b>{profile.email}</b>
        <br />
        {profile.phone} · {profile.city}
      </p>
      <div className={s.actions}>
        <LinkButton variant="primary" href={`mailto:${profile.email}`}>
          Escribir correo
        </LinkButton>
        <LinkButton href={profile.whatsappUrl}>WhatsApp</LinkButton>
        <LinkButton href={profile.githubUrl}>GitHub</LinkButton>
        <button type="button" className={s.copy} onClick={() => void copy()}>
          Copiar correo
        </button>
      </div>
      <span className={s.status} aria-live="polite">
        {status}
      </span>
    </>
  );
};
