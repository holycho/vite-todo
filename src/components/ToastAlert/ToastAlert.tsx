import React from "react";
import { Toast, ToastContainer } from "react-bootstrap";
import dayjs from "dayjs";
import type { ToastAlertProps } from "./types";

const ToastAlert: React.FC<ToastAlertProps> = (props) => {
  const handleClose = () => {
    if (props.onClose) props.onClose();
  }

  return (
    <ToastContainer position="top-end" className="p-3">
      <Toast show={props.show} delay={3000} autohide onClose={handleClose}>
        <Toast.Header>
          <strong className="me-auto">{props.title}</strong>
          {props.showTime && (
            <small>{dayjs().format('HH:mm:ss')}</small>
          )}
        </Toast.Header>
        <Toast.Body>{props.msg}</Toast.Body>
      </Toast>
    </ToastContainer>
  );
};

export default ToastAlert;
