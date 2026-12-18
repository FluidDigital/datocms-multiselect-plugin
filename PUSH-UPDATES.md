# Publishing an update

Run all commands from the root of this repo.

## 1. Make and test the change

- [ ] Get the latest code: `git pull`, then `npm install`
- [ ] Start the plugin: `npm run dev` (http://localhost:5173)
- [ ] In DatoCMS, switch to a **sandbox environment**, not the primary one
- [ ] Go to **Configuration > Plugins > Multi-select dropdown**, open the **⋮** menu, choose
      **Point to local server** and enter `http://localhost:5173`
- [ ] Check the plugin settings, the settings of a field, and a record: select, save, reload
- [ ] Open a record saved before the change: its selections must still be there
- [ ] Update `README.md` if the plugin works differently for users

## 2. Commit

- [ ] Run the checks: `npm test` and `npm run build`
- [ ] Commit the change. The next step needs a clean working tree:

```bash
git add -A
git status          # check what goes in
git commit -m "Describe the change"
```

## 3. Set the version

npm never accepts the same version twice. Run **one** of these:

| Command | For | Example |
| - | - | - |
| `npm version patch` | Bug fixes, README changes | 1.1.0 to 1.1.1 |
| `npm version minor` | New features | 1.1.0 to 1.2.0 |
| `npm version major` | Changes that break existing lists, fields or saved values | 1.1.0 to 2.0.0 |

It updates `package.json` and `package-lock.json`, and makes a commit and a tag.

## 4. Publish

- [ ] Push the code and the tag: `git push --follow-tags`
- [ ] Log in, if `npm whoami` gives an error: `npm login`
- [ ] Publish: `npm publish` (it runs the tests and the build first, and can ask for a 2FA code)
- [ ] Check the version: `npm view datocms-plugin-multiselect-dropdown version`

## 5. Update DatoCMS

- [ ] Wait for the upgrade notice in the project. It can take up to an hour.
- [ ] Upgrade the plugin, then check one field and one record
- [ ] Delete the sandbox, or choose **⋮ > Switch to the published version** in it
- [ ] Add any list changes made in the sandbox to the primary environment: they do not carry over

## If something goes wrong

- **A bad version is live:** in DatoCMS, choose **⋮ > Switch to different version** and enter
  the last good one. Then fix the problem and publish a new patch version.
- **"You cannot publish over the previously published versions":** do step 3 again.
- **"Git working directory not clean":** commit your changes, then run `npm version` again.
- **To try a version in DatoCMS before everyone gets it:** set a test version with
  `npm version prerelease --preid=next`, then run `npm publish --tag next`. In DatoCMS, choose
  **⋮ > Switch to different version** and enter that exact version.
