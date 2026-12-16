import {
  experience,
  extensions,
  profile,
  projects,
  routes,
  socials,
  writing,
} from '@/portfolio.config';

import { EXTENSION_PATH_PREFIX } from '@/lib/editorTabs';

// Searchable text of every page, built from the portfolio config so the
// Search view works without rendering pages. Each document is a "file" and
// each string a "line", like results in VS Code's search view.

export interface SearchDocument {
  path: string;
  lines: string[];
}

export interface SearchMatch {
  line: string;
  // Character range of the match within the line
  start: number;
  end: number;
}

export interface SearchResult {
  path: string;
  matches: SearchMatch[];
}

const pathFor = (label: string) =>
  routes.find(route => route.label === label)?.path ?? '/';

export const SEARCH_DOCUMENTS: SearchDocument[] = [
  {
    path: pathFor('Home'),
    lines: [profile.name, profile.role, profile.intro],
  },
  {
    path: pathFor('About'),
    lines: [
      profile.name,
      profile.currentPosition,
      profile.location,
      ...profile.bio,
      ...experience.flatMap(item => [
        [item.role, item.company].filter(Boolean).join(' · '),
        ...(item.highlights ?? []),
        ...(item.description ? [item.description] : []),
      ]),
      ...writing.map(publication => publication.name),
      profile.beyondCode,
    ],
  },
  {
    path: pathFor('Contact'),
    lines: socials.map(social => `${social.id}: ${social.handle};`),
  },
  {
    path: pathFor('Projects'),
    lines: projects.flatMap(project => [project.title, project.description]),
  },
  ...extensions.map(extension => ({
    path: `${EXTENSION_PATH_PREFIX}${extension.id}`,
    lines: [
      extension.name,
      extension.publisher,
      extension.description,
      ...(extension.details ? [extension.details] : []),
    ],
  })),
];

export interface SearchOptions {
  matchCase?: boolean;
  wholeWord?: boolean;
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const searchPortfolio = (
  query: string,
  { matchCase = false, wholeWord = false }: SearchOptions = {}
): SearchResult[] => {
  if (!query.trim()) return [];

  const pattern = new RegExp(
    wholeWord ? `\\b${escapeRegExp(query)}\\b` : escapeRegExp(query),
    matchCase ? 'g' : 'gi'
  );

  return SEARCH_DOCUMENTS.flatMap(document => {
    const matches = document.lines.flatMap(line =>
      [...line.matchAll(pattern)].map(match => ({
        line,
        start: match.index,
        end: match.index + match[0].length,
      }))
    );
    return matches.length > 0 ? [{ path: document.path, matches }] : [];
  });
};
