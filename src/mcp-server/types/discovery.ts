export interface TestIdItem {
  testId: string;
  visible: boolean;
  textPreview?: string;
}

export type IncludedRole =
  | 'button'
  | 'checkbox'
  | 'combobox'
  | 'dialog'
  | 'heading'
  | 'img'
  | 'link'
  | 'list'
  | 'listbox'
  | 'listitem'
  | 'menuitem'
  | 'navigation'
  | 'option'
  | 'radio'
  | 'tab'
  | 'tabpanel'
  | 'textbox';

export interface A11yNodeTrimmed {
  role: IncludedRole | string;
  name?: string;
  ref?: string;
  children?: A11yNodeTrimmed[];
  attributes?: Record<string, string>;
}

export type RawA11yNode = A11yNodeTrimmed;
