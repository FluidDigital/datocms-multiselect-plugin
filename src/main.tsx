import { connect } from 'datocms-plugin-sdk';
import 'datocms-react-ui/styles.css';
import ConfigScreen from './entrypoints/ConfigScreen';
import FieldConfigScreen from './entrypoints/FieldConfigScreen';
import FieldEditor from './entrypoints/FieldEditor';
import { optionsErrors, readFieldParameters } from './options';
import { render } from './utils/render';

connect({
  renderConfigScreen(ctx) {
    render(<ConfigScreen ctx={ctx} />);
  },
  manualFieldExtensions() {
    return [
      {
        id: 'multiselectDropdown',
        name: 'Multi-select dropdown',
        type: 'editor',
        fieldTypes: ['json'],
        configurable: true,
      },
    ];
  },
  renderManualFieldExtensionConfigScreen(_id, ctx) {
    render(<FieldConfigScreen ctx={ctx} />);
  },
  validateManualFieldExtensionParameters(_id, parameters) {
    const { listId, options } = readFieldParameters(parameters);
    const errors = listId ? undefined : optionsErrors(options);
    if (!errors) return {};
    return {
      options: typeof errors === 'string' ? errors : 'Fix the rows marked in the table.',
    };
  },
  renderFieldExtension(_id, ctx) {
    // A new path (another locale) is another value: start from a clean state
    render(<FieldEditor key={ctx.fieldPath} ctx={ctx} />);
  },
});
