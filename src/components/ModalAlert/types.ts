export interface ModalAlertProps {
  title: string;
  msg: string;
  show: boolean;
  closeText: string;
  onClose: () => void;
}
