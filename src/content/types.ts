/** Modelo del contenido del portafolio. El contenido vive separado del código de UI. */
export interface Project {
  readonly id: string;
  readonly name: string;
  readonly kind: string;
  /** Color de marca del proyecto en hex (#rrggbb). */
  readonly color: `#${string}`;
  /** URL del logo real del proyecto (svg o png). */
  readonly logo: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly tech: readonly string[];
  readonly demoUrl: string;
  readonly codeUrl: string;
}

export interface Experience {
  readonly title: string;
  readonly org: string;
  readonly period: string;
  readonly summary: string;
}

export interface Education {
  readonly degree: string;
  readonly school: string;
  readonly status: string;
}

export interface Profile {
  readonly name: string;
  readonly fullName: string;
  readonly role: string;
  readonly city: string;
  readonly intro: string;
  readonly about: readonly string[];
  readonly email: string;
  readonly phone: string;
  readonly whatsappUrl: string;
  readonly githubUrl: string;
  readonly stats: readonly { readonly value: string; readonly label: string }[];
  readonly experience: readonly Experience[];
  readonly education: readonly Education[];
  readonly skills: readonly string[];
}
