import type { TemplatePackage } from '../../loader';
import { manifest } from './manifest';
import { MinimalTemplate } from './component';

export { manifest } from './manifest';
export { MinimalTemplate } from './component';

export const minimalTemplatePackage: TemplatePackage = { manifest, component: MinimalTemplate };
