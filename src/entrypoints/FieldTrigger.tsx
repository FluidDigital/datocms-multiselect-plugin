import { MenuChevron } from 'datocms-react-ui/Chevron';
import DropdownTriggerButton from 'datocms-react-ui/Dropdown/triggers/DropdownTriggerButton';
import type { DropdownTriggerBaseProps } from 'datocms-react-ui/Dropdown/triggers/types';
import { useRef } from 'react';
import s from './styles.module.css';

type Props = DropdownTriggerBaseProps & {
  fieldLabel: string;
  placeholder: string;
  /** `missing`: the value is not in the list any more */
  selected: { value: string; label: string; missing: boolean }[];
  onRemove: (value: string) => void;
  disabled: boolean;
};

/** A dropdown trigger that looks like the multiple select of DatoCMS */
export default function FieldTrigger({
  open,
  onTrigger,
  fieldLabel,
  placeholder,
  selected,
  onRemove,
  disabled,
}: Props) {
  const trigger = useRef<HTMLButtonElement>(null);
  const empty = selected.length === 0;

  return (
    <div className={s.control} data-disabled={disabled || undefined}>
      {!empty && (
        // The mouse can open the menu from all the box; the keyboard uses the button
        <ul
          className={s.chips}
          aria-label="Selected options"
          onMouseDown={(event) => {
            const onRemoveButton = (event.target as Element).closest('button');
            if (!disabled && !onRemoveButton) onTrigger(event);
          }}
        >
          {selected.map(({ value, label, missing }) => (
            <li
              key={value}
              className={s.chip}
              data-missing={missing || undefined}
              title={missing ? `${label}: not in the list any more` : label}
            >
              <span className={s.chipLabel}>{label}</span>
              {!disabled && (
                <button
                  type="button"
                  className={s.chipRemove}
                  aria-label={`Remove ${label}`}
                  // Keeps the focus where it is, for example in the search
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={(event) => {
                    // From the keyboard: this button goes away, so move the focus
                    if (event.currentTarget === document.activeElement) {
                      trigger.current?.focus();
                    }
                    onRemove(value);
                  }}
                >
                  <svg viewBox="0 0 10 10" width="8" height="8" aria-hidden="true">
                    <path d="M1 1l8 8M9 1l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <DropdownTriggerButton
        ref={trigger}
        open={open}
        onTrigger={onTrigger}
        disabled={disabled}
        aria-label={`${fieldLabel}: ${empty ? placeholder : `${selected.length} selected`}`}
        className={s.trigger}
        data-empty={empty || undefined}
      >
        {empty && <span className={s.placeholder}>{placeholder}</span>}
        <MenuChevron />
      </DropdownTriggerButton>
    </div>
  );
}
