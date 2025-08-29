import React from "react";
import { Button, Modal } from "react-bootstrap";
import type { ModalAlertProps } from "./types";

const ModalAlert: React.FC<ModalAlertProps> = (props) => {
  const handleClose = () => {
    if (props.onClose) props.onClose();
  }

  return (
    <Modal show={props.show} onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title>{props.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{props.msg}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          {props.closeText ?? '關閉'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ModalAlert;