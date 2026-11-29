export type CompareOrientation = 'horizontal' | 'vertical';
export type MediaTheme = 'auto' | 'light' | 'dark';
export type MediaLang = 'auto' | 'ja' | 'en';

export interface LightboxImageItem {
  type?: 'image';
  src: string;
  alt?: string;
  caption?: string;
  thumb?: string;
}

export interface LightboxCompareItem {
  type: 'compare';
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  orientation?: CompareOrientation;
  value?: number;
  caption?: string;
  thumb?: string;
}

export type LightboxItem = LightboxImageItem | LightboxCompareItem;

export interface CompareChangeDetail {
  value: number;
}

export interface CompareExpandDetail {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel: string;
  afterLabel: string;
  value: number;
  orientation: CompareOrientation;
}

export interface LightboxChangeDetail {
  index: number;
  item: LightboxItem;
}
