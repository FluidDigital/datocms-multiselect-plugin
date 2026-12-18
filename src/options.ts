/** `group` is the title above the option in the menu, or empty */
export type Option = { value: string; label: string; group: string };

/** A reusable list, saved in the plugin settings */
export type SharedList = { id: string; name: string; options: Option[] };

/** The settings of one field: a shared list, or a list of its own */
export type FieldParameters = {
  listId: string | null;
  options: Option[];
  placeholder: string;
};

const asString = (value: unknown) => (typeof value === 'string' ? value : '');

/** The value that a new option gets from its label: `Navy blue` is `navy-blue` */
export const defaultValue = (label: string) =>
  label.trim().toLowerCase().replace(/\s+/g, '-');

/** Fills in the missing values. Only for editing: see `cleanRow`. */
export const fillValues = (rows: Option[]): Option[] =>
  rows.map((row) =>
    row.value.trim() ? row : { ...row, value: defaultValue(row.label) },
  );

/**
 * Options from text, one per line: `Label`, `value | Label`, or the cells of a
 * spreadsheet row (the label, the value, the group). `toValue` makes the value
 * of an option that has only a label.
 */
export function parseText(
  text: string,
  toValue = (label: string) => label,
): Option[] {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line) => {
      if (line.includes('\t')) {
        const [label, value, group = ''] = line.split('\t').map((cell) => cell.trim());
        return { label: label || value, value: value || toValue(label), group };
      }
      const pipe = line.indexOf('|');
      if (pipe === -1) return { label: line.trim(), value: toValue(line.trim()), group: '' };
      const value = line.slice(0, pipe).trim();
      const label = line.slice(pipe + 1).trim();
      return { label: label || value, value: value || toValue(label), group: '' };
    });
}

/** The rows as saved. The first version of the plugin saved them as text. */
function readOptions(saved: unknown): Option[] {
  if (typeof saved === 'string') return parseText(saved);
  if (!Array.isArray(saved)) return [];
  return saved.map((row) => ({
    label: asString(row?.label),
    value: asString(row?.value),
    group: asString(row?.group),
  }));
}

export function readSharedLists(
  parameters: Record<string, unknown> | null,
): SharedList[] {
  if (!Array.isArray(parameters?.lists)) return [];
  return parameters.lists.map((list) => ({
    id: asString(list?.id),
    name: asString(list?.name),
    options: readOptions(list?.options),
  }));
}

export function readFieldParameters(
  parameters: Record<string, unknown>,
): FieldParameters {
  return {
    listId: asString(parameters.listId) || null,
    options: readOptions(parameters.options),
    placeholder: asString(parameters.placeholder),
  };
}

/**
 * Trimmed rows. A saved row with no value stands for its label as it is, because
 * records can already hold that: do not use `defaultValue` here.
 */
const cleanRow = ({ label, value, group }: Option): Option => ({
  label: label.trim(),
  value: value.trim() || label.trim(),
  group: group.trim(),
});

/** The options to show: no empty rows and no repeated values */
export function usableOptions(rows: Option[]): Option[] {
  const seen = new Set<string>();
  return rows.map(cleanRow).filter(({ value }) => {
    if (!value || seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

export function countOptions(rows: Option[]): string {
  const count = usableOptions(rows).length;
  return `${count} ${count === 1 ? 'option' : 'options'}`;
}

/**
 * The options of each group, in the order in which the groups first appear.
 * The options with no group come first, under the empty name.
 */
export function groupOptions(options: Option[]): [string, Option[]][] {
  const groups = new Map<string, Option[]>([['', []]]);
  for (const option of options) {
    groups.set(option.group, [...(groups.get(option.group) ?? []), option]);
  }
  return [...groups].filter(([, members]) => members.length > 0);
}

export type RowError = { label?: string; value?: string };

/** The errors of a list: of the whole list, or of each row. Empty rows are fine. */
export function optionsErrors(
  rows: Option[],
): string | (RowError | undefined)[] | undefined {
  const cleaned = rows.map(cleanRow);
  if (!cleaned.some(({ value }) => value)) return 'Add at least one option.';

  const seen = new Set<string>();
  const errors = cleaned.map(({ label, value }): RowError | undefined => {
    if (!value) return undefined;
    if (!label) return { label: 'Enter a label.' };
    if (seen.has(value)) return { value: 'Each value can be used only once.' };
    seen.add(value);
    return undefined;
  });
  return errors.some(Boolean) ? errors : undefined;
}

/** The selected values, or `null` when the field holds something else */
export function parseValue(raw: unknown): string[] | null {
  if (raw === null || raw === undefined || raw === '') return [];
  if (typeof raw !== 'string') return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === null) return [];
    return Array.isArray(parsed) && parsed.every((v) => typeof v === 'string')
      ? parsed
      : null;
  } catch {
    return null;
  }
}

/**
 * The JSON for the field, in the order that the editor chose. An empty selection
 * is `null`, so that the "required" validation of DatoCMS works.
 */
export function serializeValue(values: string[]): string | null {
  return values.length > 0 ? JSON.stringify([...new Set(values)]) : null;
}

/** The values with one of them at another index */
export function moveValue(values: string[], value: string, to: number): string[] {
  const others = values.filter((v) => v !== value);
  return [...others.slice(0, to), value, ...others.slice(to)];
}
