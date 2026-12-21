import { useEffect, useState, type FormEvent } from "react";
import { ApiError, ticketsApi, type TicketFilters } from "./api/ticketsApi";
import { TicketFiltersBar } from "./components/TicketFilters";
import { TicketList } from "./components/TicketList";
import { TicketModal } from "./components/TicketModal";
import type {
  TicketPriority,
  TicketResponse,
  TicketStatus,
  TicketType,
  UpdateTicketRequest,
} from "./types/ticket";

export function App() {
  const [tickets, setTickets] = useState<TicketResponse[]>([]);
  const [filters, setFilters] = useState<TicketFilters>({
    status: "",
    priority: "",
    type: "",
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TicketType>("BUG");
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM");
  const [assignee, setAssignee] = useState("");

  const [editingTicket, setEditingTicket] = useState<TicketResponse | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [modalFieldErrors, setModalFieldErrors] = useState<Record<string, string>>({});

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function loadTickets(nextFilters: TicketFilters = filters) {
    setLoading(true);
    setError(null);
    try {
      const data = await ticketsApi.list(nextFilters);
      setTickets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets(filters);
  }, [filters.status, filters.priority, filters.type]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      await ticketsApi.create({
        title,
        description: description.trim() || undefined,
        type,
        priority,
        assignee: assignee.trim() || undefined,
      });
      setTitle("");
      setDescription("");
      setAssignee("");
      await loadTickets();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError("Could not create ticket");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id: string, status: TicketStatus) {
    setError(null);
    try {
      const updated = await ticketsApi.update(id, { status });
      setTickets((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update ticket");
    }
  }

  function handleOpenEdit(ticket: TicketResponse) {
    setModalFieldErrors({});
    setEditingTicket(ticket);
  }

  async function handleSaveEdit(id: string, payload: UpdateTicketRequest) {
    setError(null);
    setModalFieldErrors({});
    setSavingEdit(true);
    try {
      const updated = await ticketsApi.update(id, payload);
      setTickets((prev) => prev.map((t) => (t.id === id ? updated : t)));
      setEditingTicket(null);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setModalFieldErrors(err.fieldErrors);
      } else {
        setError("Failed to update ticket");
      }
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await ticketsApi.remove(id);
      setTickets((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete ticket");
    }
  }

  return (
    <main className="app-container">
      <header className="app-header">
        <h1>Ticket Tracker</h1>
      </header>

      <form className="create-form" onSubmit={handleCreate}>
        <input
          placeholder="Ticket title *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as TicketType)}
        >
          <option value="BUG">BUG</option>
          <option value="FEATURE">FEATURE</option>
          <option value="TASK">TASK</option>
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as TicketPriority)}
        >
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
        </select>
        <input
          placeholder="Assignee (optional)"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
        />
        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Create"}
        </button>
      </form>

      <input
        className="description-input"
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      {fieldErrors.title && <p className="error-text">{fieldErrors.title}</p>}
      {error && <p className="error-text">{error}</p>}

      <TicketFiltersBar filters={filters} onChange={setFilters} />

      <TicketList
        tickets={tickets}
        loading={loading}
        onStatusChange={handleStatusChange}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      <TicketModal
        ticket={editingTicket}
        saving={savingEdit}
        fieldErrors={modalFieldErrors}
        onClose={() => setEditingTicket(null)}
        onSave={handleSaveEdit}
      />
    </main>
  );
}

export default App;
