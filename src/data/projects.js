import { vimeoProjects } from './vimeo.js'

/* Work section = the Vimeo library only.
   The showreel at the top keeps its own source
   (showreelSrc in src/config/site.js). */
export const projects = vimeoProjects

export const categories = [
  'All',
  ...Array.from(new Set(projects.map((p) => p.category))),
]