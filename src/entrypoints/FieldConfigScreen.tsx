import type { RenderManualFieldExtensionConfigScreenCtx } from 'datocms-plugin-sdk';
import Canvas from 'datocms-react-ui/Canvas';
import FieldWrapper from 'datocms-react-ui/FieldWrapper';
import SelectInput from 'datocms-react-ui/SelectInput';
import StringInput from 'datocms-react-ui/StringInput';
import { useState } from 'react';
import {
  type FieldParameters,
  readFieldParameters,
  readSharedLists,
  usableOptions,
} from '../options';
import OptionsInput from './OptionsInput';
import s from './styles.module.css';

type Props = { ctx: RenderManualFieldExtensionConfigScreenCtx };

const OWN_LIST = 'own';

export default function FieldConfigScreen({ ctx }: Props) {
  const [parameters, setParameters] = useState(() => readFieldParameters(ctx.parameters));
  const lists = readSharedLists(ctx.plugin.attributes.parameters);
  const list = lists.find(({ id }) => id === parameters.listId);

  const update = (changes: Partial<FieldParameters>) => {
    const next = { ...parameters, ...changes };
    setParameters(next);
    ctx.setParameters(next);
  };

  return (
    <Canvas ctx={ctx}>
      <div className={s.fieldConfig}>
        <FieldWrapper
          label="List"
          required
          hint={
            list
              ? `${usableOptions(list.options).length} options. Edit this list in the plugin settings.`
              : 'Shared lists are created in the plugin settings.'
          }
          error={
            parameters.listId && !list
              ? 'The shared list of this field was deleted. Choose another one.'
              : undefined
          }
        >
          <SelectInput
            clearable={false}
            value={parameters.listId ?? OWN_LIST}
            onChange={(id) => update({ listId: id === OWN_LIST ? null : id })}
            // All in groups: SelectInput shows no text for the value of a group
            // that comes after a plain option
            options={[
              {
                label: 'Own list',
                options: [{ value: OWN_LIST, label: 'Only for this field' }],
              },
              {
                label: 'Shared lists',
                options: lists.map(({ id, name }) => ({ value: id, label: name })),
              },
            ]}
          />
        </FieldWrapper>
        {!parameters.listId && (
          <OptionsInput
            value={parameters.options}
            onChange={(options) => update({ options })}
            showErrors={Boolean(ctx.errors.options)}
          />
        )}
        <FieldWrapper label="Placeholder" hint="Shows when nothing is selected.">
          <StringInput
            value={parameters.placeholder}
            onChange={(placeholder) => update({ placeholder: placeholder ?? '' })}
            placeholder="Select options"
          />
        </FieldWrapper>
      </div>
    </Canvas>
  );
}
