import FieldWrapper from 'datocms-react-ui/FieldWrapper';
import TableList, { type TableListColumn } from 'datocms-react-ui/TableList';
import type { ClipboardEvent } from 'react';
import { type Option, optionsErrors, parseText, usableOptions } from '../options';
import s from './styles.module.css';

type Props = {
  value: Option[];
  onChange: (value: Option[]) => void;
  /** Also shows the error of an empty list */
  showErrors: boolean;
};

const COLUMNS: TableListColumn<Option>[] = [
  { id: 'label', field: 'label', label: 'Label', grow: 3 },
  { id: 'value', field: 'value', label: 'Value', grow: 2, code: true },
];

const ADD = { label: 'Add option', newItem: (): Option => ({ label: '', value: '' }) };

export default function OptionsInput({ value, onChange, showErrors }: Props) {
  const count = usableOptions(value).length;

  // Rows copied from a spreadsheet, or lines of text, become rows here. Any
  // other paste is a normal paste in the cell.
  const handlePaste = (event: ClipboardEvent) => {
    const text = event.clipboardData.getData('text/plain').trim();
    if (!/[\n\t]/.test(text)) return;
    event.preventDefault();
    onChange([
      ...value.filter((row) => row.label.trim() || row.value.trim()),
      ...parseText(text),
    ]);
  };

  // The value is filled in once, so a new wording of the label later does not
  // change what the records have saved
  const handleBlur = ({ index, field }: { index: number; field: string }) => {
    const row = value[index];
    if (field !== 'label' || !row?.label.trim() || row.value.trim()) return;
    onChange(value.map((r, i) => (i === index ? { ...r, value: r.label.trim() } : r)));
  };

  return (
    <div className={s.options} onPasteCapture={handlePaste}>
      <FieldWrapper
        label="Options"
        required
        hint={`Editors see the label, records save the value. To add many at once, paste rows from a spreadsheet. ${count} ${count === 1 ? 'option' : 'options'}.`}
      >
        <TableList<Option>
          value={value}
          onChange={onChange}
          onCellBlur={handleBlur}
          columns={COLUMNS}
          errors={optionsErrors(value)}
          touched={showErrors || value.length > 0}
          emptyMessage="No options yet"
          add={ADD}
          sortable
        />
      </FieldWrapper>
    </div>
  );
}
