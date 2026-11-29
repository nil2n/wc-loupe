import { LoupeCompareElement } from './compare-element';
import { LoupeBoxElement } from './lightbox-element';

export { LoupeCompareElement } from './compare-element';
export { LoupeBoxElement } from './lightbox-element';
export type {
  CompareChangeDetail,
  CompareExpandDetail,
  CompareOrientation,
  LightboxChangeDetail,
  LightboxCompareItem,
  LightboxImageItem,
  LightboxItem,
  MediaLang,
  MediaTheme,
} from './types';

export function registerLoupe(): void {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get('loupe-compare')) {
    customElements.define('loupe-compare', LoupeCompareElement);
  }
  if (!customElements.get('loupe-box')) {
    customElements.define('loupe-box', LoupeBoxElement);
  }
}

registerLoupe();
