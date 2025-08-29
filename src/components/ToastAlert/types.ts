export interface ToastAlertProps {
  title: string;
  msg: string;
  showTime: boolean;
  show: boolean;
  delay: number;
  onClose: () => void;
}