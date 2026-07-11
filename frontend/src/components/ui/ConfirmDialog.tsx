import { Button } from "./Button";
import { Modal } from "./Modal";

export const ConfirmDialog = ({
  open,
  title,
  description,
  onClose,
  onConfirm,
  isLoading,
}: {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}) => (
  <Modal open={open} title={title} onClose={onClose} className="max-w-md">
    <p className="text-sm text-muted-foreground">{description}</p>
    <div className="mt-6 flex justify-end gap-3">
      <Button variant="ghost" onClick={onClose}>
        Cancelar
      </Button>
      <Button variant="danger" onClick={onConfirm} isLoading={isLoading}>
        Confirmar
      </Button>
    </div>
  </Modal>
);
