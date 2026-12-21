import type { TicketResponse, TicketStatus } from "../types/ticket";

interface TicketListProps {
  tickets: TicketResponse[];
  loading: boolean;
  onStatusChange: (id: string, status: TicketStatus) => void;
  onEdit: (ticket: TicketResponse) => void;
  onDelete: (id: string) => void;
}

export function TicketList({
  tickets,
  loading,
  onStatusChange,
  onEdit,
  onDelete,
}: TicketListProps) {
  if (loading) {
    return <p>Loading tickets...</p>;
  }

  if (tickets.length === 0) {
    return <p>No tickets match the current filters.</p>;
  }

  return (
    <ul className="ticket-list">
      {tickets.map((ticket) => (
        <li key={ticket.id} className="ticket-card">
          <div>
            <strong>{ticket.title}</strong>
            <div className="ticket-meta">
              {ticket.type} · {ticket.priority}
              {ticket.assignee ? ` · ${ticket.assignee}` : ""}
            </div>
            {ticket.description && (
              <p className="ticket-description">{ticket.description}</p>
            )}
          </div>

          <div className="ticket-actions">
            <select
              value={ticket.status}
              onChange={(e) =>
                onStatusChange(ticket.id, e.target.value as TicketStatus)
              }
            >
              <option value="OPEN">OPEN</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="CLOSED">CLOSED</option>
            </select>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onEdit(ticket)}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => onDelete(ticket.id)}
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
