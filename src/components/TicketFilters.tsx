import type { TicketFilters } from "../api/ticketsApi";
import type { TicketPriority, TicketStatus, TicketType } from "../types/ticket";

interface TicketFiltersProps {
  filters: TicketFilters;
  onChange: (next: TicketFilters) => void;
}

export function TicketFiltersBar({ filters, onChange }: TicketFiltersProps) {
  return (
    <div className="filter-bar">
      <select
        value={filters.status ?? ""}
        onChange={(e) =>
          onChange({ ...filters, status: e.target.value as TicketStatus | "" })
        }
      >
        <option value="">All Statuses</option>
        <option value="OPEN">OPEN</option>
        <option value="IN_PROGRESS">IN_PROGRESS</option>
        <option value="CLOSED">CLOSED</option>
      </select>

      <select
        value={filters.priority ?? ""}
        onChange={(e) =>
          onChange({
            ...filters,
            priority: e.target.value as TicketPriority | "",
          })
        }
      >
        <option value="">All Priorities</option>
        <option value="LOW">LOW</option>
        <option value="MEDIUM">MEDIUM</option>
        <option value="HIGH">HIGH</option>
      </select>

      <select
        value={filters.type ?? ""}
        onChange={(e) =>
          onChange({ ...filters, type: e.target.value as TicketType | "" })
        }
      >
        <option value="">All Types</option>
        <option value="BUG">BUG</option>
        <option value="FEATURE">FEATURE</option>
        <option value="TASK">TASK</option>
      </select>
    </div>
  );
}
