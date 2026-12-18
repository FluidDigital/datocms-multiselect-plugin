# Multi-select dropdown: build tasklist

A field editor for DatoCMS **JSON** fields: a dropdown with a search box and a
checkbox beside each option, for lists too long for the usual multi-selects.

## Design

| Topic | Decision |
| - | - |
| Plugin type | Manual field extension (`editor`) on `json` fields, set up per field |
| UI | `Dropdown` from `datocms-react-ui`, which has checkbox options, search and a footer |
| Stored value | JSON array of strings, e.g. `["red","blue"]`, the same as DatoCMS's built-in multi-select |
| Options | Shared lists in the plugin settings, or a list in the field's own settings. A table of Label and Value; rows can be pasted from a spreadsheet |
| Permissions | None |

## Tasks

- [x] 1. Scaffold from the official template
- [x] 2. Prove the dropdown works inside an iframe (simulated host)
- [x] 3. Option and value logic, with unit tests
- [x] 4. Settings: shared lists in the plugin, own list per field, validation
- [x] 5. Field editor: search, checkboxes, Select all, Clear, removable chips in the field
- [x] README

### 6. Test in a real DatoCMS project
- [ ] Install as a private plugin and assign it to a JSON field
- [ ] Save, reload and publish a record
- [ ] A `required` field fails validation when nothing is selected
- [ ] Localised field, and a field inside a block
- [ ] Switch an existing built-in multi-select field to the plugin and back

### 7. Publish
- [x] Add author and homepage (repo URL) to `package.json`
- [x] Cover image
- [ ] Preview video (optional, for the directory listing)
- [ ] `npm publish`, then install from the plugin directory (listed within an hour)

## Left out for now

Option groups, min/max selection limits.
