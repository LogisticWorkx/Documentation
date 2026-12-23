"""
MkDocs hook: pages that are online but hidden, for people who get the direct link (docs/en/Development).

Every page in a folder of HIDDEN_FOLDERS:
- only exists in the language it's written in: the i18n plugin would otherwise copy it to the other languages
- has no links to the page in other languages, so also no language switcher
- isn't in the sitemap

The rest is arranged elsewhere:
- not in the menu, without a message about it in the build: not_in_nav in mkdocs.yml
- not in the search and not in search engines: "search: exclude: true" and "hidden: true" at the top of the page
  (overrides/main.html turns "hidden" into a noindex tag)
- no PDF: generate-pdfs.js skips pages with that noindex tag
"""
from mkdocs.plugins import event_priority

HIDDEN_FOLDERS = ("en/Development/",)


def is_hidden(file):
    return file.src_uri.startswith(HIDDEN_FOLDERS)


@event_priority(-200)  # after the i18n plugin (-100), which adds the copies for the other languages
def on_files(files, config):
    i18n = config.plugins["i18n"]
    language = i18n.current_language

    # The sitemap is made from the i18n plugin's own list of pages
    pages = i18n.i18n_files_per_language[language]
    i18n.i18n_files_per_language[language] = [page for page in pages if not is_hidden(page)]

    for file in list(files):
        if is_hidden(file) and not file.src_uri.startswith(language + "/"):
            files.remove(file)
    return files


@event_priority(-200)  # after the i18n plugin (50), which sets the links again for every page
def on_page_context(context, page, config, nav):
    if is_hidden(page.file):
        config.extra.alternate = []
    return context
