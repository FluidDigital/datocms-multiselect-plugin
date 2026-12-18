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

Options are rows in a table with three columns:

| Label | Value | Group (optional) |
| - | - | - |
| Red | red | Warm |
| Navy blue | navy | Cool |

Editors see the **label**; records save the **value**. If you leave the value empty, it
is filled in from the label, in lower case and with hyphens for spaces ("Navy blue"
becomes `navy-blue`). You can change it. Drag rows to change their order.

Options with the same **group** show together under its name in the dropdown. Groups
follow the order in which they first appear in the table, and options with no group come
first. Groups are only for display: they are not saved in records.

To add many options at once, copy columns from a spreadsheet (label, value, group) and
paste them into a label or value cell. To group options that you already have, paste one
column of group names into a group cell: it fills that row and the rows below.

## Saved value

The field holds a JSON array of strings, in the order of the list:

```json
["red", "navy"]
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
