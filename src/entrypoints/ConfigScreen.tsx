import type { RenderConfigScreenCtx } from 'datocms-plugin-sdk';
import Button from 'datocms-react-ui/Button';
import Canvas from 'datocms-react-ui/Canvas';
import FieldWrapper from 'datocms-react-ui/FieldWrapper';
import StringInput from 'datocms-react-ui/StringInput';
import { useState } from 'react';
import {
  fillValues,
  optionsErrors,
  readFieldParameters,
  readSharedLists,
  type SharedList,
  usableOptions,
} from '../options';
import OptionsInput from './OptionsInput';
import s from './styles.module.css';

type Props = { ctx: RenderConfigScreenCtx };

const nameError = (list: SharedList, lists: SharedList[]) => {
  const name = list.name.trim();
  if (!name) return 'Enter a name.';
  return lists.some((other) => other.id !== list.id && other.name.trim() === name)
    ? 'Another list has this name.'
    : undefined;
};

export default function ConfigScreen({ ctx }: Props) {
  const saved = readSharedLists(ctx.plugin.attributes.parameters);
  const [lists, setLists] = useState(saved);
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const canEdit = ctx.currentRole.meta.final_permissions.can_edit_schema;

  const update = (id: string, changes: Partial<SharedList>) =>
    setLists((old) => old.map((l) => (l.id === id ? { ...l, ...changes } : l)));

  const remove = async (list: SharedList) => {
    if (saved.some(({ id }) => id === list.id)) {
      const fields = (await ctx.loadFieldsUsingPlugin()).filter(
        ({ attributes: { appearance } }) =>
          appearance.editor === ctx.plugin.id &&
          readFieldParameters(appearance.parameters as Record<string, unknown>)
            .listId === list.id,
      );
      if (fields.length > 0) {
        const names = fields.map((f) => f.attributes.label).join(', ');
        const confirmed = await ctx.openConfirm({
          title: `Delete "${list.name}"?`,
          content: `These fields use it and will have no options until you choose another list: ${names}. Values already saved in records are kept.`,
          choices: [{ label: 'Delete list', value: true, intent: 'negative' }],
          cancel: { label: 'Cancel', value: false },
        });
        if (!confirmed) return;
      }
    }
    setLists((old) => old.filter(({ id }) => id !== list.id));
  };

  const save = async () => {
    // Enter saves without leaving the cell, so a value can still be missing
    const filled = lists.map((l) => ({ ...l, options: fillValues(l.options) }));
    if (filled.some((l) => nameError(l, filled) || optionsErrors(l.options))) {
      setLists(filled);
      setShowErrors(true);
      return;
    }
    const cleaned = filled.map((l) => ({
      ...l,
      name: l.name.trim(),
      options: usableOptions(l.options),
    }));
    setSaving(true);
    try {
      await ctx.updatePluginParameters({
        ...ctx.plugin.attributes.parameters,
        lists: cleaned,
      });
      setLists(cleaned);
      setShowErrors(false);
      ctx.notice('Lists saved.');
    } catch {
      ctx.alert('The lists could not be saved. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Canvas ctx={ctx}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <p>
          Shared lists can be used by any number of fields. To give one field its
          own list, set it in the Presentation tab of that field.
        </p>
        {lists.map((list) => (
          <section key={list.id} className={s.list} aria-label={list.name || 'New list'}>
            <FieldWrapper
              label="List name"
              required
              error={showErrors ? nameError(list, lists) : undefined}
            >
              <StringInput
                value={list.name}
                onChange={(name) => update(list.id, { name: name ?? '' })}
                placeholder="Colours"
              />
            </FieldWrapper>
            <OptionsInput
              value={list.options}
              onChange={(options) => update(list.id, { options })}
              showErrors={showErrors}
            />
            <Button
              tone="alert"
              size="small"
              expand={false}
              label="Delete list"
              onClick={() => remove(list)}
            />
          </section>
        ))}
        <div className={s.actions}>
          <Button
            expand={false}
            label="Add a list"
            onClick={() =>
              setLists((old) => [
                ...old,
                { id: crypto.randomUUID(), name: '', options: [] },
              ])
            }
          />
          <Button
            submit
            tone="primary"
            expand={false}
            label="Save lists"
            busy={saving}
            disabled={!canEdit || JSON.stringify(lists) === JSON.stringify(saved)}
          />
        </div>
      </form>
    </Canvas>
  );
}
