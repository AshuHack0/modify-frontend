/** Category names from the design, pointed at the closest search in the marketplace. */
export const NAV_CATEGORIES: [label: string, href: string][] = [
  ['Wheels & tyres', '/parts?cat=wheels&all=1'],
  ['Suspension', '/parts?cat=suspension&all=1'],
  ['Exhaust', '/parts?q=exhaust&all=1'],
  ['Intake & turbo', '/parts?q=turbo&all=1'],
  ['Brakes', '/parts?cat=brakes&all=1'],
  ['Exterior', '/parts?cat=exterior&all=1'],
  ['Interior', '/parts?q=interior&all=1'],
  ['Lighting', '/parts?q=lighting&all=1'],
];

export const hrefFor = (label: string) => NAV_CATEGORIES.find(([l]) => l === label)?.[1] ?? '/parts';
