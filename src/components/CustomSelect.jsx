import { Dropdown } from 'react-bootstrap';

export default function CustomSelect({
  value,
  options = [],
  onChange,
  iconClass = '',
  placeholder = 'Select...',
  ariaLabel = 'Select option',
  minWidth = 140,
  align = 'start',
}) {
  const selected = options.find((opt) => String(opt.value) === String(value));

  return (
    <Dropdown align={align}>
      <Dropdown.Toggle
        variant="light"
        aria-label={ariaLabel}
        className="custom-select-toggle d-inline-flex align-items-center justify-content-between gap-2"
        style={{ minWidth }}
      >
        <span className="d-inline-flex align-items-center gap-2 text-truncate">
          {iconClass && <i className={`bi ${iconClass} text-brand`} />}
          <span className="text-truncate">{selected ? selected.label : placeholder}</span>
        </span>
        <i className="bi bi-chevron-down custom-select-chevron" />
      </Dropdown.Toggle>

      <Dropdown.Menu className="custom-dropdown-menu">
        {options.length === 0 ? (
          <Dropdown.ItemText className="small text-secondary">No options</Dropdown.ItemText>
        ) : (
          options.map((opt) => {
            const isActive = String(opt.value) === String(value);
            return (
              <Dropdown.Item
                key={opt.value}
                active={false}
                onClick={() => onChange(opt.value)}
                className={`custom-dropdown-item d-flex align-items-center justify-content-between gap-3 ${
                  isActive ? 'is-selected' : ''
                }`}
              >
                <span className="text-truncate">{opt.label}</span>
                {isActive && <i className="bi bi-check2 text-brand fw-bold" />}
              </Dropdown.Item>
            );
          })
        )}
      </Dropdown.Menu>
    </Dropdown>
  );
}
