export type Option = { value: string; label: string };

/** A reusable list, saved in the plugin settings */
export type SharedList = { id: string; name: string; options: Option[] };

/** The settings of one field: a shared list, or a list of its own */
export type FieldParameters = {
  listId: string | null;
  options: Option[];
  placeholder: string;
};

const asString = (value: unknown) => (typeof value === 'string' ? value : '');

/**
 * Options from text, one per line: `Label`, `value | Label`, or the two cells
 * of a spreadsheet row (the label, then the value)
 */
export function parseText(text: string): Option[] {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line) => {
      if (line.includes('\t')) {
        const [label, value] = line.split('\t').map((cell) => cell.trim());
        return { label: label || value, value: value || label };
      }
      const pipe = line.indexOf('|');
      if (pipe === -1) return { label: line.trim(), value: line.trim() };
      const value = line.slice(0, pipe).trim();
      const label = line.slice(pipe + 1).trim();
      return { label: label || value, value: value || label };
    });
}

/** The rows as saved. The first version of the plugin saved them as text. */
function readOptions(saved: unknown): Option[] {
  if (typeof saved === 'string') return parseText(saved);
  if (!Array.isArray(saved)) return [];
  return saved.map((row) => ({
    label: asString(row?.label),
    value: asString(row?.value),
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

/** Trimmed rows. A row with no value saves its label. */
const cleanRow = ({ label, value }: Option): Option => ({
  label: label.trim(),
  value: value.trim() || label.trim(),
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
 * The JSON for the field, in the order of the options. Values that are not in
 * the options any more stay, at the end. An empty selection is `null`, so that
 * the "required" validation of DatoCMS works.
 */
export function serializeValue(values: string[], options: Option[]): string | null {
  const selected = new Set(values);
  const known = options.map((o) => o.value).filter((v) => selected.has(v));
  known.forEach((v) => selected.delete(v));
  const all = [...known, ...selected];
  return all.length > 0 ? JSON.stringify(all) : null;
}
