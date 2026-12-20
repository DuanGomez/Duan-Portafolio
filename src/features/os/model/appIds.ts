import type { projects } from '@/content';

export type ProjectId = (typeof projects)[number]['id'];
export type SystemAppId = 'welcome' | 'about' | 'experience' | 'contact' | 'terminal';
export type AppId = SystemAppId | `project:${ProjectId}`;

export const projectAppId = (id: ProjectId): AppId => `project:${id}`;

export const isProjectApp = (id: AppId): id is `project:${ProjectId}` => id.startsWith('project:');

export const projectIdOf = (id: `project:${ProjectId}`): ProjectId => id.slice('project:'.length) as ProjectId;
