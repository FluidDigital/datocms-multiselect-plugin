# Multi-select dropdown

A DatoCMS plugin that turns a JSON field into a searchable dropdown with a
checkbox beside each option. It is made for lists that are too long to show in full.

## Set up

1. Install the plugin.
2. Optional: in the plugin settings, create **shared lists** that many fields can use.
3. Add a **JSON** field to a model or block. In its **Presentation** tab, choose
   **Multi-select dropdown** as the field editor.
4. Under **List**, pick a shared list, or **Only for this field** to give the field
   its own options.

## Options

Each option is a row in a table. Drag rows to change their order.

| Label | Value | Group (optional) |
| - | - | - |
| Red | red | Warm |
| Orange | orange | Warm |
| Navy blue | navy-blue | Cool |
| Other | other | |

- **Label**: what editors see.
- **Value**: what records save, and what your code gets.
- **Group**: the title that the option shows under in the dropdown.

### Default values

You only need to type the label. If the value is empty, the plugin fills it in from the
label, in lower case and with hyphens for spaces: "Navy blue" becomes `navy-blue`.

This is only a starting point: type over it to use any value you want. Clear the value to
get the default back. If you reword the label later, the value stays the same.

### Groups

Give options the same group name to show them together under that title. The table above
gives this dropdown:

```
[ ] Other

Warm
[ ] Red
[ ] Orange

Cool
[ ] Navy blue
```

- Groups follow the order in which they first appear in the table. Their options do not
  have to be next to each other.
- Options with no group come first.
- Searching for the name of a group finds all its options.
- Groups are only for display. They are not saved in records, so you can add, rename or
  remove them at any time.

### Paste from a spreadsheet

- **Add many options**: copy the columns label, value and group, in that order, and paste
  them into a label or value cell. The value and group columns are optional.
- **Group options that you already have**: copy one column of group names and paste it
  into a group cell. It fills that row and the rows below.

## Select and reorder

Ticked options show as chips in the field, and a new one goes to the end. Drag the chips
to change their order, or focus the X of a chip and press the left or right arrow key.

The order of the chips is the order in the API. The order of the dropdown does not change.

## Saved value

The field holds a JSON array of strings, in the order that the editor chose:

```json
["red", "navy-blue"]
```

An empty selection is saved as `null`. DatoCMS's built-in multi-select for JSON
fields also edits an array of strings.

Labels are not saved, so you can reword them at any time. If you change or remove a
**value**, records that use it keep it. The editor marks it as no longer in the list
until someone removes it.

## Development

```bash
npm install
npm run dev    # http://localhost:5173
npm test
npm run build
```

To try it in a project, add a private plugin in **Configuration > Plugins** with
`http://localhost:5173` as its entry point URL. Use Chrome or Firefox.
