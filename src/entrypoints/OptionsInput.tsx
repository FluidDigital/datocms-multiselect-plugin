import FieldWrapper from 'datocms-react-ui/FieldWrapper';
import TableList, { type TableListColumn } from 'datocms-react-ui/TableList';
import { type ClipboardEvent, useId, useMemo } from 'react';
import {
  defaultValue,
  fillValues,
  groupOptions,
  type Option,
  optionsErrors,
  parseText,
  usableOptions,
} from '../options';
import s from './styles.module.css';

type Props = {
  value: Option[];
  onChange: (value: Option[]) => void;
  /** Also shows the error of an empty list */
  showErrors: boolean;
};

const columnsWith = (groupNamesId: string): TableListColumn<Option>[] => [
  { id: 'label', field: 'label', label: 'Label', grow: 3 },
  { id: 'value', field: 'value', label: 'Value', grow: 2, code: true },
  {
    id: 'group',
    field: 'group',
    label: 'Group (optional)',
    grow: 2,
    render: ({ index, value, onChange, onBlur, inputProps }) => (
      <input
        {...inputProps}
        type="text"
        autoComplete="off"
        list={groupNamesId}
        data-group-row={index}
        value={value as string}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
      />
    ),
  },
];

export default function OptionsInput({ value, onChange, showErrors }: Props) {
  const options = usableOptions(value);
  const count = options.length;
  const groupNames = groupOptions(options).flatMap(([name]) => name || []);
  const groupNamesId = useId();
  const columns = useMemo(() => columnsWith(groupNamesId), [groupNamesId]);

  // Rows copied from a spreadsheet, or lines of text, become rows here. Any
  // other paste is a normal paste in the cell.
  const handlePaste = (event: ClipboardEvent) => {
    const raw = event.clipboardData.getData('text/plain');
    const text = raw.trim();
    if (!/[\n\t]/.test(text)) return;
    event.preventDefault();

    // One column in a group cell: the groups of this row and the rows below
    const { groupRow } = (event.target as HTMLElement).dataset;
    if (groupRow !== undefined && !text.includes('\t')) {
      const names = raw.replace(/\r?\n$/, '').split(/\r?\n/);
      onChange(
        value.map((row, i) => ({
          ...row,
          group: names[i - Number(groupRow)]?.trim() ?? row.group,
        })),
      );
      return;
    }
    onChange([
      ...value.filter((row) => row.label.trim() || row.value.trim()),
      ...parseText(text, defaultValue),
    ]);
  };

  // The value is filled in once, so a new wording of the label later does not
  // change what the records have saved
  const handleBlur = ({ index, field }: { index: number; field: string }) => {
    const row = value[index];
    if (field === 'group' || !row?.label.trim() || row.value.trim()) return;
    onChange(value.map((r, i) => (i === index ? fillValues([r])[0] : r)));
  };

  return (
    <div className={s.options} onPasteCapture={handlePaste}>
      <FieldWrapper
        label="Options"
        required
        hint={`Editors see the label, records save the value. Options with the same group show together under its name. To add many at once, paste rows from a spreadsheet. ${count} ${count === 1 ? 'option' : 'options'}.`}
      >
        <TableList<Option>
          value={value}
          onChange={onChange}
          onCellBlur={handleBlur}
          columns={columns}
          errors={optionsErrors(value)}
          touched={showErrors || value.length > 0}
          emptyMessage="No options yet"
          add={{
            label: 'Add option',
            // Most often, the next option is in the same group
            newItem: () => ({ label: '', value: '', group: value[value.length - 1]?.group ?? '' }),
          }}
          sortable
        />
      </FieldWrapper>
      <datalist id={groupNamesId}>
        {groupNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
    </div>
  );
}
