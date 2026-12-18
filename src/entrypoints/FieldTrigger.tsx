import { MenuChevron } from 'datocms-react-ui/Chevron';
import DropdownTriggerButton from 'datocms-react-ui/Dropdown/triggers/DropdownTriggerButton';
import type { DropdownTriggerBaseProps } from 'datocms-react-ui/Dropdown/triggers/types';
import { SortableItem, SortableList } from 'datocms-react-ui/dnd';
import { useRef } from 'react';
import s from './styles.module.css';

type Props = DropdownTriggerBaseProps & {
  fieldLabel: string;
  placeholder: string;
  /** `missing`: the value is not in the list any more */
  selected: { value: string; label: string; missing: boolean }[];
  onRemove: (value: string) => void;
  onMove: (value: string, to: number) => void;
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
  onMove,
  disabled,
}: Props) {
  const trigger = useRef<HTMLButtonElement>(null);
  const empty = selected.length === 0;

  return (
    <div className={s.control} data-disabled={disabled || undefined}>
      {!empty && (
        <SortableList
          axis="horizontal"
          disabled={disabled}
          onDrop={({ draggableId, destination }) => onMove(draggableId, destination.index)}
        >
          {/* The mouse can open the menu from all the box; the keyboard uses the button.
              On click, not on mouse down: that would stop the drag of a chip. */}
          <ul
            className={s.chips}
            aria-label="Selected options"
            onClick={(event) => {
              const onRemoveButton = (event.target as Element).closest('button');
              if (!disabled && !onRemoveButton) onTrigger(event);
            }}
          >
            {selected.map(({ value, label, missing }, index) => (
              <SortableItem key={value} id={value} index={index}>
                {({ ref, isDragging, dropIndicator }) => (
                  <li
                    ref={ref}
                    className={s.chipItem}
                    data-dragging={isDragging || undefined}
                    title={missing ? `${label}: not in the list any more` : label}
                  >
                    <div className={s.chip} data-missing={missing || undefined}>
                      <span className={s.chipLabel}>{label}</span>
                      {!disabled && (
                        <button
                          type="button"
                          className={s.chipRemove}
                          aria-label={`Remove ${label}`}
                          aria-description="Press the left or right arrow key to move it"
                          // Keeps the focus where it is, for example in the search
                          onMouseDown={(event) => event.preventDefault()}
                          onKeyDown={(event) => {
                            const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
                            if (!step) return;
                            event.preventDefault();
                            const to = index + step;
                            if (to >= 0 && to < selected.length) onMove(value, to);
                          }}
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
                    </div>
                    {dropIndicator}
                  </li>
                )}
              </SortableItem>
            ))}
          </ul>
        </SortableList>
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
