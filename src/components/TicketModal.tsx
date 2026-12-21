import { useEffect, useState, type FormEvent } from "react";
import type {
  TicketPriority,
  TicketResponse,
  TicketStatus,
  TicketType,
  UpdateTicketRequest,
} from "../types/ticket";

interface TicketModalProps {
  ticket: TicketResponse | null;
  saving: boolean;
  fieldErrors: Record<string, string>;
  onClose: () => void;
  onSave: (id: string, payload: UpdateTicketRequest) => Promise<void>;
}

export function TicketModal({
  ticket,
  saving,
  fieldErrors,
  onClose,
  onSave,
}: TicketModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TicketType>("BUG");
  const [status, setStatus] = useState<TicketStatus>("OPEN");
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM");
  const [assignee, setAssignee] = useState("");

  useEffect(() => {
    if (!ticket) return;
    setTitle(ticket.title);
    setDescription(ticket.description ?? "");
    setType(ticket.type);
    setStatus(ticket.status);
    setPriority(ticket.priority);
    setAssignee(ticket.assignee ?? "");
  }, [ticket]);

  if (!ticket) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!ticket) return;

    await onSave(ticket.id, {
      title,
      description: description.trim() || undefined,
      type,
      status,
      priority,
      assignee: assignee.trim() || undefined,
    });
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <h2>Edit Ticket</h2>

        <form className="modal-form" onSubmit={handleSubmit}>
          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          {fieldErrors.title && (
            <p className="error-text">{fieldErrors.title}</p>
          )}

          <textarea
            placeholder="Description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="modal-select-row">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as TicketType)}
            >
              <option value="BUG">BUG</option>
              <option value="FEATURE">FEATURE</option>
              <option value="TASK">TASK</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TicketStatus)}
            >
              <option value="OPEN">OPEN</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="CLOSED">CLOSED</option>
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
          </div>

          <input
            placeholder="Assignee"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
          />

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
