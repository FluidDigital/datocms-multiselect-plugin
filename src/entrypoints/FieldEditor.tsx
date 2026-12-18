import type { RenderFieldExtensionCtx } from 'datocms-plugin-sdk';
import Button from 'datocms-react-ui/Button';
import Callout from 'datocms-react-ui/Callout';
import Canvas from 'datocms-react-ui/Canvas';
import { Dropdown } from 'datocms-react-ui/Dropdown';
import { Fragment, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  groupOptions,
  moveValue,
  parseValue,
  readFieldParameters,
  readSharedLists,
  serializeValue,
  usableOptions,
} from '../options';
import FieldTrigger from './FieldTrigger';
import s from './styles.module.css';

type Props = { ctx: RenderFieldExtensionCtx };

// Room under the field for about 7 options with the search and the footer.
// Longer lists scroll.
const MAX_MENU_HEIGHT = 357;
// The search, the footer and the gaps around the menu
const MENU_HEIGHT_WITHOUT_OPTIONS = 137;
const OPTION_HEIGHT = 32;
const GROUP_TITLE_HEIGHT = 56;

/**
 * The value of the field, with a local copy. A write comes back from DatoCMS
 * later, so without the copy two quick ticks would lose the first one.
 */
function useFieldValue(ctx: RenderFieldExtensionCtx) {
  const external =
    ctx.fieldPath
      .split('.')
      .reduce<unknown>(
        (value, key) => (value as Record<string, unknown> | undefined)?.[key],
        ctx.formValues,
      ) ?? null;
  const [raw, setRaw] = useState(external);
  const latest = useRef(external);
  const inFlight = useRef<unknown[]>([]);

  useEffect(() => {
    const index = inFlight.current.lastIndexOf(external);
    inFlight.current = index === -1 ? [] : inFlight.current.slice(index + 1);
    // An echo of an old write: a newer one is on its way
    if (inFlight.current.length > 0) return;
    latest.current = external;
    setRaw(external);
  }, [external]);

  const write = (next: string | null) => {
    if (next === latest.current) return;
    latest.current = next;
    inFlight.current.push(next);
    setRaw(next);
    ctx.setFieldValue(ctx.fieldPath, next);
  };

  return { raw, latest, write };
}

type WhileOpenProps = { onChange: (open: boolean) => void; children: ReactNode };

/** Dropdown renders its children only while it is open: report it */
function WhileOpen({ onChange, children }: WhileOpenProps) {
  useLayoutEffect(() => {
    onChange(true);
    return () => onChange(false);
  }, [onChange]);
  return children;
}

export default function FieldEditor({ ctx }: Props) {
  const { raw, latest, write } = useFieldValue(ctx);
  const [open, setOpen] = useState(false);
  const content = useRef<HTMLDivElement>(null);

  const parameters = readFieldParameters(ctx.parameters);
  const list = readSharedLists(ctx.plugin.attributes.parameters).find(
    ({ id }) => id === parameters.listId,
  );
  const options = usableOptions(
    parameters.listId ? (list?.options ?? []) : parameters.options,
  );
  const groups = groupOptions(options);
  const contentHeight =
    options.length * OPTION_HEIGHT +
    groups.filter(([name]) => name).length * GROUP_TITLE_HEIGHT;
  const labels = new Map(options.map(({ value, label }) => [value, label]));

  // Not the auto-resizer of the Canvas: it gives the frame the height of the
  // menu, and the menu takes the height of the frame, so together they grow
  // until a long list shows in full. It also counts the chips scrolled out of view.
  useLayoutEffect(() => {
    const canvas = content.current?.parentElement;
    if (!canvas) return;
    const menuHeight = open
      ? Math.min(MAX_MENU_HEIGHT, MENU_HEIGHT_WITHOUT_OPTIONS + contentHeight)
      : 0;
    const update = () =>
      ctx.updateHeight(Math.ceil(canvas.getBoundingClientRect().height) + menuHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [open, contentHeight]);

  const values = parseValue(raw);
  const selected = new Set(values);

  const current = () => parseValue(latest.current) ?? [];
  const toggle = (value: string, on: boolean) =>
    write(
      serializeValue(
        on ? [...current(), value] : current().filter((v) => v !== value),
      ),
    );
  const selectAll = () =>
    write(serializeValue([...current(), ...options.map((o) => o.value)]));

  return (
    <Canvas ctx={ctx} noAutoResizer>
      <div ref={content}>
        {options.length === 0 ? (
          <Callout tone="warning" title="This field has no options">
            {parameters.listId && !list
              ? 'Its shared list was deleted. Choose another list in the field settings.'
              : 'Add some in the field settings.'}
          </Callout>
        ) : (
          <Dropdown
            triggerComponent={FieldTrigger}
            className={s.dropdown}
            disabled={ctx.disabled}
            fieldLabel={ctx.field.attributes.label}
            placeholder={parameters.placeholder || 'Select options'}
            selected={[...selected].map((value) => ({
              value,
              label: labels.get(value) ?? value,
              missing: !labels.has(value),
            }))}
            onRemove={(value) => toggle(value, false)}
            onMove={(value, to) => write(serializeValue(moveValue(current(), value, to)))}
          >
            {() => (
              <WhileOpen onChange={setOpen}>
                <Dropdown.Menu minWidth={280}>
                  {groups.map(([name, members]) => {
                    const items = members.map(({ value, label }) => (
                      <Dropdown.Option
                        key={value}
                        // The search also finds the options by their group
                        keywords={name ? [name] : undefined}
                        checkbox={{
                          checked: selected.has(value),
                          onChange: (on) => toggle(value, on),
                        }}
                      >
                        {label}
                      </Dropdown.Option>
                    ));
                    return name ? (
                      <Dropdown.Group key={name} name={name}>
                        {items}
                      </Dropdown.Group>
                    ) : (
                      <Fragment key="">{items}</Fragment>
                    );
                  })}
                  <Dropdown.Footer>
                    <Button
                      tone="ghost"
                      size="micro"
                      label={`Select all ${options.length}`}
                      onClick={selectAll}
                    />
                    <Button
                      tone="ghost"
                      size="micro"
                      label="Clear"
                      disabled={selected.size === 0}
                      onClick={() => write(null)}
                    />
                  </Dropdown.Footer>
                </Dropdown.Menu>
              </WhileOpen>
            )}
          </Dropdown>
        )}
        {values === null && (
          <p className={s.warning}>
            This field holds data that is not a list of options. Selecting an
            option replaces it.
          </p>
        )}
      </div>
    </Canvas>
  );
}
