import Modal from "./Modal";
import Button from "./Button";

export default function ConfirmDialog({ open, message, onConfirm, onCancel }) {
  return (
    <Modal open={open} title="Confirm" onClose={onCancel}>
      <p>{message}</p>
      <div className="dialog-actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          deactivate
        </Button>
      </div>
    </Modal>
  );
}
