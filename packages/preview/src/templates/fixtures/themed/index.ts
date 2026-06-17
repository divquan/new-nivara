import type { TemplatePackage } from '../../loader';
import { manifest } from './manifest';
import { ThemedTemplate } from './component';

export { manifest } from './manifest';
export { ThemedTemplate } from './component';

export const themedTemplatePackage: TemplatePackage = { manifest, component: ThemedTemplate };
