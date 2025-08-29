export interface RadioGroupProps {
  groupId: string;
  dataSource: RadioItem[];
  onChange: (item: RadioItem) => void;
}

export interface RadioItem {
  id: string;
  text: string;
  value: string;
  lng?: string;
}